// Start of HomeScreen layout file
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TextInput,
  Switch,
  ImageSourcePropType,
} from 'react-native';
import ChefListScreen from './ChefListScreen';

// Category dishes shown at top
type Dish = {
  name: string;
  uri: ImageSourcePropType;
  veg: boolean;
  category: string;
};

// Chefs and their dishes fetched from backend
type Chef = {
  name: string;
  rating: number;
  distance: string;
  time: string;
  dishes: { name: string; uri: ImageSourcePropType; rating: number }[];
};

const HomeScreen: React.FC = () => {
  const [search, setSearch] = useState<string>('');
  const [isVeg, setIsVeg] = useState<boolean>(false);

  const dishes: Dish[] = [
    { name: 'Biryani', uri: require('../assets/Biryani.png'), veg: false, category: 'rice' },
    { name: 'South Indian', uri: require('../assets/South-Thali.png'), veg: false, category: 'rice' },
    { name: 'North Indian', uri: require('../assets/North-Thali.png'), veg: false, category: 'rice' },
    { name: 'Idli', uri: { uri: 'https://via.placeholder.com/150' }, veg: true, category: 'tiffin' },
    { name: 'Pasta', uri: { uri: 'https://via.placeholder.com/150' }, veg: true, category: 'snacks' },
  ];

  
  const filteredDishes = isVeg ? dishes.filter(d => d.veg) : dishes;


  return (
    <View style={styles.container}>
      <View style={styles.stickyHeader}>
        <View style={styles.searchRow}>
          <TextInput
            placeholder="Search dishes or chefs..."
            value={search}
            onChangeText={setSearch}
            style={styles.searchInput}
            placeholderTextColor="#D62828"
          />
          <View style={styles.toggleRow}>
            <Text style={[styles.toggleLabel, isVeg && { color: 'green' }]}>Veg</Text>
            <Switch
              value={isVeg}
              onValueChange={setIsVeg}
              thumbColor={isVeg ? 'green' : '#ccc'}
              trackColor={{ false: '#ccc', true: '#d6f5d6' }}
            />
          </View>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.stickyScroll}>
          {filteredDishes.map((dish, index) => (
            <View key={index} style={styles.dishBox}>
              <View style={styles.imageWrapper}>
                <Image source={dish.uri} style={styles.dishScrollImage} />
              </View>
              <Text style={styles.dishScrollText}>{dish.name}</Text>
            </View>
          ))}
        </ScrollView>
      </View>

      <ScrollView>
       {/* <View style={styles.section}>
          <Text style={styles.sectionTitle}>Top Dishes</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {topRatedChefDishes.map((dish, index) => (
              <View key={index} style={styles.topDishCard}>
                <Image source={dish.uri} style={styles.topDishImage} />
                <View style={styles.topDishOverlay}>
                  <Text style={styles.ratingText}>⭐ {dish.rating.toFixed(1)}</Text>
                </View>
                <View style={styles.chefInfo}>
                  <Text style={styles.chefName}>{dish.name}</Text>
                  <Text style={styles.chefDetails}>By {dish.chef}</Text>
                </View>
              </View>
            ))}
          </ScrollView>
        </View> */}

        <ChefListScreen isVeg={isVeg} />
      </ScrollView>
    </View>
  );
};

export default HomeScreen;

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FDFDFD',
    flex: 1,
    padding: 0,
  },
  stickyHeader: {
    backgroundColor: '#FDFDFD',
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
    paddingBottom:10,
  },
  searchInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#D62828',
    borderRadius: 10,
    padding: 12,
    fontFamily: 'Poppins-Regular',
    backgroundColor: '#fff',
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 10,
  },
  toggleLabel: {
    marginRight: 6,
    color: '#D62828',
    fontWeight: '600',
    fontFamily: 'Poppins-Regular',
  },
  stickyScroll: {
    marginBottom: 16,
    paddingVertical:15,
    borderBottomColor: '#DDCFC1',
     borderBottomWidth: 1,
     borderTopWidth:1,
     borderTopColor:'#DDCFC1'
  },
  section: {
    marginBottom: 24,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 12,
    fontFamily: 'Poppins-Medium',
  },
  dishBox: {
    marginRight: 16,
    alignItems: 'center',
  },
  imageWrapper: {
    width: 80,
    height: 80,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 40,
    overflow: 'hidden',
  },
  dishScrollImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  dishScrollText: {
    marginTop: 8,
    fontFamily: 'Poppins-SemiBold',
    fontSize: 13,
    color: '#D62828',
  },
  topDishCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginRight: 12,
    width: 280,
    overflow: 'hidden',
  },
  topDishImage: {
    width: '100%',
    height: 160,
    resizeMode: 'cover',
  },
  topDishOverlay: {
    position: 'absolute',
    top: 6,
    right: 6,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  ratingText: {
    fontSize: 12,
    color: '#fff',
    fontFamily: 'Poppins-Medium',
  },
  chefInfo: {
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  chefName: {
    fontSize: 15,
    fontWeight: 'bold',
    fontFamily: 'Poppins-SemiBold',
    color: '#D62828',
  },
  chefDetails: {
    fontSize: 13,
    marginTop: 4,
    fontFamily: 'Poppins-Regular',
    color: '#D62828',
  },
});