import React, {useState, useRef, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  FlatList,
  TouchableOpacity,
  Modal,
  TouchableWithoutFeedback,
  Animated,
  Dimensions,
  TextInput,
} from 'react-native';
import {RouteProp, useRoute} from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Feather';
import {useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';

const screenWidth = Dimensions.get('window').width;

type Dish = {
  name: string;
  uri: any;
  imageUrls: string[];
  rating: number;
  price: number;
  description: string;
  isVeg?: boolean;
  serving: number;
};

type RootStackParamList = {
  ChefMenu: {
    chefName: string;
    dishes: Dish[];
    distance: string;
    rating: number;
  };
  Cart: {
    cartItems: Dish[];
  };
};

type ChefMenuRouteProp = RouteProp<RootStackParamList, 'ChefMenu'>;
type CartItem = Dish & {quantity: number};

const ChefMenuScreen: React.FC = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<ChefMenuRouteProp>();
  const {chefName, dishes, distance, rating} = route.params;

  const [selectedDish, setSelectedDish] = useState<Dish | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [searchText, setSearchText] = useState('');
  const cartAnim = useState(new Animated.Value(0))[0];
  const flatListRef = useRef<FlatList>(null);
  const indexRef = useRef(0);

  // Clear cart when navigating back from CartScreen
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      // Check if coming back from CartScreen
      const routes = navigation.getState().routes;
      const previousRoute = routes[routes.length - 2]?.name;
      if (previousRoute === 'Cart') {
        setCartItems([]); 
      }
    });
    return unsubscribe;
  }, [navigation]);

  const getQuantity = (dish: Dish | null) =>
    dish ? cartItems.find(item => item.name === dish.name)?.quantity || 0 : 0;

  const addToCart = (dish: Dish | null) => {
    if (!dish) return;
    setCartItems(prev => {
      const existing = prev.find(item => item.name === dish.name);
      if (existing) {
        return prev.map(item =>
          item.name === dish.name
            ? {...item, quantity: item.quantity + 1}
            : item,
        );
      } else {
        return [...prev, {...dish, quantity: 1}];
      }
    });
    showCart();
  };

  const removeFromCart = (dish: Dish | null) => {
    if (!dish) return;
    setCartItems(prev => {
      const existing = prev.find(item => item.name === dish.name);
      if (existing?.quantity === 1) {
        return prev.filter(item => item.name !== dish.name);
      } else {
        return prev.map(item =>
          item.name === dish.name
            ? {...item, quantity: item.quantity - 1}
            : item,
        );
      }
    });
  };

  const showCart = () => {
    Animated.timing(cartAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  };

  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = cartItems.reduce(
    (sum, item) => sum + item.quantity * item.price,
    0,
  );

  const filteredDishes = dishes.filter(dish =>
    dish.name.toLowerCase().includes(searchText.toLowerCase()),
  );

  useEffect(() => {
    const timer = setInterval(() => {
      if (selectedDish?.imageUrls?.length && flatListRef.current) {
        indexRef.current =
          (indexRef.current + 1) % selectedDish.imageUrls.length;
        flatListRef.current.scrollToIndex({
          index: indexRef.current,
          animated: true,
        });
      }
    }, 3000);
    return () => clearInterval(timer);
  }, [selectedDish]);

  return (
    <View style={{flex: 1, backgroundColor: '#FDFDFD'}}>
      <View style={styles.chefDetailsContainer}>
        <View style={styles.chefInfoLeft}>
          <Text style={styles.chefTitle}>{chefName}</Text>
          <Text style={styles.chefSubtext}>📍 {distance}</Text>
        </View>
        <View style={styles.ratingBadge}>
          <Text style={styles.ratingText}>
            {typeof rating === 'number' ? rating.toFixed(1) : 'N/A'} ⭐
          </Text>
        </View>
      </View>

      <ScrollView style={styles.scrollContainer}>
        <Text style={styles.sectionTitle}>Chef's Menu</Text>

        <TextInput
          style={styles.searchInput}
          placeholder="Search dishes..."
          value={searchText}
          onChangeText={setSearchText}
          placeholderTextColor="#D62828"
        />

        {filteredDishes.map((dish, index) => (
          <TouchableOpacity
            key={index}
            style={styles.card}
            onPress={() => {
              setSelectedDish(dish);
              setModalVisible(true);
            }}
            activeOpacity={0.9}>
            <View
              style={{flexDirection: 'row', justifyContent: 'space-between'}}>
              <View style={{flex: 1}}>
                <View style={styles.vegIconContainer}>
                  <View
                    style={[
                      styles.vegIcon,
                      {backgroundColor: dish.isVeg ? '#218838' : '#D62828'},
                    ]}
                  />
                </View>
                <Text style={styles.dishName}>{dish.name}</Text>
                <Text style={styles.price}>₹{dish.price.toFixed(2)}</Text>

                <Text style={styles.desc}>{dish.rating} ⭐</Text>
                <Text style={styles.desc}>{dish.description}</Text>
              </View>
              <View style={styles.cardRight}>
                <Image source={{ uri: dish.imageUrls[0] }} style={styles.dishImage} />
                {getQuantity(dish) > 0 ? (
                  <View style={styles.quantityContainer}>
                    <TouchableOpacity onPress={() => removeFromCart(dish)}>
                      <Text style={styles.qtyBtn}>-</Text>
                    </TouchableOpacity>
                    <Text style={styles.qtyText}>{getQuantity(dish)}</Text>
                    <TouchableOpacity onPress={() => addToCart(dish)}>
                      <Text style={styles.qtyBtn}>+</Text>
                    </TouchableOpacity>
                  </View>
                ) : (
                  <TouchableOpacity
                    style={styles.addButton}
                    onPress={() => addToCart(dish)}>
                    <Text style={styles.addText}>ADD +</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setModalVisible(false)}>
        <TouchableWithoutFeedback onPress={() => setModalVisible(false)}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback>
              <View style={styles.modalContent}>
                {selectedDish?.imageUrls && (
                  <FlatList
                    ref={flatListRef}
                    data={selectedDish.imageUrls}
                    horizontal
                    pagingEnabled
                    showsHorizontalScrollIndicator={false}
                    keyExtractor={(_, index) => index.toString()}
                    renderItem={({item}) => (
                      <Image source={{uri: item}} style={styles.modalImage} />
                    )}
                  />
                )}
                <Text style={styles.modalDishName}>{selectedDish?.name}</Text>
                <Text style={styles.modalPrice}>
                  ₹{selectedDish?.price.toFixed(2)}
                </Text>
                <Text style={styles.modalPrice}>
                  Serves - {selectedDish?.serving}
                </Text>
                <Text style={styles.modalDesc}>
                  {selectedDish?.description}
                </Text>
                {getQuantity(selectedDish) === 0 ? (
                  <TouchableOpacity
                    style={styles.addButton}
                    onPress={() => selectedDish && addToCart(selectedDish)}>
                    <Text style={styles.addText}>ADD +</Text>
                  </TouchableOpacity>
                ) : (
                  <View style={styles.quantityContainer}>
                    <TouchableOpacity
                      onPress={() => removeFromCart(selectedDish)}>
                      <Text style={styles.qtyBtn}>-</Text>
                    </TouchableOpacity>
                    <Text style={styles.qtyText}>
                      {getQuantity(selectedDish)}
                    </Text>
                    <TouchableOpacity onPress={() => addToCart(selectedDish)}>
                      <Text style={styles.qtyBtn}>+</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
      {cartItems.length > 0 && (
        <Animated.View
          style={[
            styles.cartBanner,
            {
              transform: [
                {
                  translateY: cartAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [100, 0],
                  }),
                },
              ],
            },
          ]}>
          <Text style={styles.cartBannerText}>
            {totalItems} Item{totalItems > 1 ? 's' : ''} added • ₹{totalPrice.toFixed(2)}
          </Text>
          <TouchableOpacity
            style={styles.viewCartButton}
            onPress={() => navigation.navigate('Cart', {cartItems})}>
            <Text style={styles.viewCartText}>View Cart</Text>
            <Icon name="chevron-right" size={18} color="#fff" style={{marginLeft: 6}} />
          </TouchableOpacity>
        </Animated.View>
      )}
    </View>
  );
};

export default ChefMenuScreen;

const styles = StyleSheet.create({
  searchInput: {
    marginBottom: 10,
    backgroundColor: '#fff',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#D62828',
    paddingVertical: 10,
    paddingHorizontal: 16,
    fontSize: 14,
    color: '#333',
  },
  chefDetailsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 16,
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#DDCFC1',
    paddingHorizontal: 16,
  },
  chefInfoLeft: {
    flex: 1,
  },
  chefTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#D62828',
    fontFamily: 'Poppins-Bold',
  },
  chefSubtext: {
    color: '#D62828',
    fontSize: 14,
    fontFamily: 'Poppins-Regular',
    marginTop: 2,
  },
  ratingBadge: {
    backgroundColor: '#218838',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  ratingText: {
    color: '#fff',
    fontSize: 13,
    fontFamily: 'Poppins-Bold',
  },
  scrollContainer: {
    flex: 1,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 18,
    color: '#D62828',
    marginVertical: 12,
    fontFamily: 'Poppins-SemiBold',
  },
  card: {
    flexDirection: 'column',
    borderBottomWidth: 1,
    borderBottomColor: '#DDCFC1',
    paddingVertical: 12,
    marginBottom: 0,
  },
  cardLeft: {
    flex: 1,
  },
  dishName: {
    color: '#D62828',
    fontSize: 16,
    fontFamily: 'Poppins-SemiBold',
  },
  price: {
    color: '#D62828',
    fontSize: 15,
    fontFamily: 'Poppins-Medium',
  },
  desc: {
    color: '#D62828',
    fontSize: 12,
    fontFamily: 'Poppins-Regular',
  },
  cardRight: {
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dishImage: {
    width: 120,
    height: 100,
    borderRadius: 8,
  },
  addButton: {
    backgroundColor: '#218838',
    paddingHorizontal: 12,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 6,
    borderRadius: 6,
    marginTop: 8,
  },
  addText: {
    color: '#fff',
    fontFamily: 'Poppins-SemiBold',
    fontSize: 13,
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#218838',
    borderRadius: 6,
    paddingHorizontal: 8,
    marginTop: 8,
  },
  qtyBtn: {
    fontSize: 16,
    color: '#fff',
    paddingHorizontal: 10,
    paddingVertical: 4,
    fontFamily: 'Poppins-Bold',
  },
  qtyText: {
    fontSize: 14,
    color: '#fff',
    paddingHorizontal: 10,
    fontFamily: 'Poppins-Medium',
  },
  vegIconContainer: {
    width: 18,
    height: 18,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  vegIcon: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    padding: 16,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  modalImage: {
    width: screenWidth,
    height: 200,
    resizeMode: 'cover',
  },
  modalDishName: {
    fontSize: 18,
    fontFamily: 'Poppins-SemiBold',
    color: '#A52A2A',
    marginBottom: 4,
  },
  modalPrice: {
    fontSize: 16,
    fontFamily: 'Poppins-Medium',
    color: '#A52A2A',
    marginBottom: 4,
  },
  modalDesc: {
    fontSize: 13,
    fontFamily: 'Poppins-Regular',
    color: '#333',
    marginBottom: 16,
  },
  cartBanner: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    backgroundColor: '#218838',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 14,
    elevation: 6,
  },
  cartBannerText: {
    color: 'white',
    fontFamily: 'Poppins-SemiBold',
    fontSize: 14,
  },
  viewCartText: {
    color: 'white',
    fontFamily: 'Poppins-Medium',
    fontSize: 14,
    textDecorationLine: 'underline',
  },
  viewCartButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});