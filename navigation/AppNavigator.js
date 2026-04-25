import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from '../screens/Home';
import Login from '../screens/Login';
import Otp from '../screens/Otp';
import Register from '../screens/Register'
import Splash from '../screens/Splash';
import AddressSelector from '../screens/AddressSelectorScreen';
import MyAccount from '../screens/MyAccount';
import AddAddress from '../screens/AddAddress';
import ChefList from '../screens/ChefListScreen';
import ChefMenu from '../screens/ChefMenuScreen';
import Cart from '../screens/CartScreen';
import OrderStatus from '../screens/OrderStatusScreen';



const Stack = createNativeStackNavigator();

const AppNavigator = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }} initialRouteName="Splash">
     <Stack.Screen name="Splash" component={Splash} options={{ headerShown: false }} />
    <Stack.Screen name='Login' component={Login}/>
    <Stack.Screen name='Otp' component={Otp}/>
    <Stack.Screen name="Home" component={HomeScreen} />
    <Stack.Screen name='Register' component={Register} />
    <Stack.Screen name='AddressSelector' component={AddressSelector} />
    <Stack.Screen name='MyAccount' component={MyAccount} />
    <Stack.Screen name='AddAddress' component={AddAddress} />
    <Stack.Screen name='ChefList' component={ChefList}/>
    <Stack.Screen name='ChefMenu' component={ChefMenu}/>
    <Stack.Screen name='Cart' component={Cart}/>
      <Stack.Screen name='OrderStatus' component={OrderStatus}/>

    
  </Stack.Navigator>
);

export default AppNavigator;
