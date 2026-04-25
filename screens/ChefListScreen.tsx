import React, {useState, useEffect, useRef} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  FlatList,
  Dimensions,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import Geolocation from 'react-native-geolocation-service';
import axios from 'axios';

const screenWidth = Dimensions.get('window').width;

interface DishPreview {
  imageUrls: string[];
  name: string;
  rating: number;
  price: number;
  description: string;
  isVeg: boolean;
  serving: number;
}

interface Chef {
  id: string;
  name: string;
  photoUrl: string;
  rating: number;
  distance: string;
  dishes: DishPreview[];
}

type RootStackParamList = {
  ChefMenu: {
    chefName: string;
    dishes: DishPreview[];
    distance: string;
    rating: number;
  };
};

// ✅ Distance Calculator
const calculateDistanceInKm = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): string => {
  const toRad = (value: number) => (value * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return `${(R * c).toFixed(1)} km`;
};

// ✅ Carousel Component
const DishCarousel: React.FC<{images: string[]}> = ({images}) => {
  const flatListRef = useRef<FlatList>(null);
  const indexRef = useRef(0);

  useEffect(() => {
    const timer = setInterval(() => {
      if (images.length > 1 && flatListRef.current) {
        indexRef.current = (indexRef.current + 1) % images.length;
        flatListRef.current.scrollToIndex({
          index: indexRef.current,
          animated: true,
        });
      }
    }, 4000);

    return () => clearInterval(timer);
  }, [images]);


  return (
   <View style={styles.carouselWrapper}>
      <FlatList
        ref={flatListRef}
        data={images}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(_, i) => i.toString()}
        renderItem={({item}) => (
          <Image source={{uri: item}} style={styles.dishImage} />
        )}
      />
    </View>
  );
};

const ChefListScreen: React.FC<{ isVeg: boolean }> = ({ isVeg }) => {

  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [chefs, setChefs] = useState<Chef[]>([]);
  const [loading, setLoading] = useState(true);
  const [userLocation, setUserLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);

  useEffect(() => {
    Geolocation.getCurrentPosition(
      position => {
        const {latitude, longitude} = position.coords;
        setUserLocation({latitude, longitude});
      },
      error => {
        console.error('Location error:', error);
      },
      {enableHighAccuracy: true, timeout: 15000, maximumAge: 10000},
    );
  }, []);

  useEffect(() => {
  if (!userLocation) return;

  const fetchChefs = async () => {
    try {
      const response = await axios.get(
        'https://svaadya-backend.onrender.com/available-chefs-with-dishes',
      );

      if (response.data.success) {
        const chefsFromApi = response.data.chefs
          .filter((chef: any) => !isVeg || chef.isVeg === true)
          .map((chef: any) => {
            const chefLat = chef.latitude;
            const chefLon = chef.longitude;
            const distance =
              chefLat && chefLon
                ? calculateDistanceInKm(
                    userLocation.latitude,
                    userLocation.longitude,
                    chefLat,
                    chefLon,
                  )
                : 'N/A';

            return {
              id: chef.id,
              name: chef.name,
              photoUrl: chef.photoUrl || 'https://via.placeholder.com/40',
              rating: chef.rating ?? 4.5,
              distance,
              dishes: chef.dishes.map((dish: any) => ({
                imageUrls: dish.imageUrls?.length
                  ? dish.imageUrls
                  : ['https://via.placeholder.com/300x200'],
                name: dish.name,
                rating: dish.rating ?? 4.0,
                price: dish.price,
                description: dish.description,
                isVeg: dish.isVeg,
                serving: dish.servingSize,
              })),
            };
          });

        setChefs(chefsFromApi);
      }
    } catch (err) {
      console.error('Error fetching chefs:', err);
    } finally {
      setLoading(false);
    }
  };

  fetchChefs();
}, [userLocation, isVeg]); 


  const handleChefPress = (
    chefName: string,
    dishes: DishPreview[],
    distance: string,
    rating: number,
  ) => {
    navigation.navigate('ChefMenu', {chefName, dishes, distance, rating});
  };

  if (loading || !userLocation) {
    return (
      <ActivityIndicator size="large" color="#D62828" style={{marginTop: 40}} />
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>{chefs.length} Chefs Delivering to you</Text>
      {chefs.map(chef => (
        <TouchableOpacity
          key={chef.id}
          style={styles.chefCard}
          onPress={() =>
            handleChefPress(chef.name, chef.dishes, chef.distance, chef.rating)
          }>
          {chef.dishes[0]?.imageUrls && (
            <DishCarousel images={chef.dishes[0].imageUrls} />
          )}
          <View style={styles.infoContainer}>
            <View style={styles.photoRow}>
              <Image source={{uri: chef.photoUrl}} style={styles.chefPhoto} />
              <View style={{marginLeft: 10}}>
                <Text style={styles.chefName}>{chef.name}</Text>
                <Text style={styles.chefRating}>
                  ⭐ {chef.rating.toFixed(1)} • {chef.distance}
                </Text>
              </View>
            </View>
          </View>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
};

export default ChefListScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FDFDFD',
    padding: 16,
  },
  header: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
    fontFamily: 'Poppins-Medium',
    color:'#D62828'
  },
  chefCard: {
    marginBottom: 24,
    backgroundColor: 'white',
    borderRadius: 12,
    elevation: 3,
    shadowColor: '#000', // iOS shadow
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.2,
    shadowRadius: 4,
    borderWidth:1,
    borderColor:'#D62828'
  },
 
  infoContainer: {
    padding: 10,
  },
  photoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  chefPhoto: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#eee',
  },
  chefName: {
    fontSize: 16,
    fontWeight: 'bold',
    fontFamily: 'Poppins-SemiBold',
    color: '#D62828',
  },
  chefRating: {
    fontSize: 14,
    color: '#D62828',
    marginTop: 4,
    fontFamily: 'Poppins-Regular',
  },
  carouselWrapper: {
  borderTopLeftRadius: 12,
  borderTopRightRadius: 12,
  overflow: 'hidden',
},
dishImage: {
  width: screenWidth,
  height: 160,
  resizeMode: 'cover',
},
});
