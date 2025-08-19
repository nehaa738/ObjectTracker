import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';

import SplashScreen from '../screens/SplashScreen';
import LoginScreen from '../screens/LoginScreen';
import SignupScreen from '../screens/SignupScreen';
import ForgotPasswordScreen from '../screens/ForgotPasswordScreen';
import HomeScreen from '../screens/HomeScreen';
import LostItemPostScreen from '../screens/LostItemPostScreen';

import LostItemsMapScreen from '../screens/LostItemsMapScreen';
import FoundItemPostScreen from '../screens/FoundItemPostScreen';
import FoundItemListScreen from '../screens/FoundItemListScreen';
import ProfileScreen from '../screens/ProfileScreen';
import EditProfileScreen from '../screens/EditProfileScreen';
import SettingsScreen from '../screens/SettingsScreen';
import ItemDetailsScreen from '../screens/ItemDetailsScreen';
import SearchItemScreen from '../screens/SearchItemScreen';
import AllItemsListScreen from '../screens/AllItemsListScreen';
import LostItemListScreen from '../screens/LostItemListScreen';


const Stack = createStackNavigator();

const AppNavigator = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Splash" component={SplashScreen} />
    <Stack.Screen name="Login" component={LoginScreen} />
    <Stack.Screen name="Signup" component={SignupScreen} />
    <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
    <Stack.Screen name="Home" component={HomeScreen} />
    <Stack.Screen name="LostItemPost" component={LostItemPostScreen} />
    <Stack.Screen name="Lost" component={LostItemListScreen} />
    <Stack.Screen name="Search" component={SearchItemScreen} />
    <Stack.Screen name="Map" component={LostItemsMapScreen} />
    <Stack.Screen name="Found" component={FoundItemListScreen} />
    <Stack.Screen name="FoundItemPost" component={FoundItemPostScreen} />
    <Stack.Screen name="Profile" component={ProfileScreen} />
    <Stack.Screen name="Edit Profile" component={EditProfileScreen} />
    <Stack.Screen name="Settings" component={SettingsScreen} />
    <Stack.Screen name="AllItemsList" component={AllItemsListScreen} />
    <Stack.Screen name="ItemDetails" component={ItemDetailsScreen} />
  </Stack.Navigator>
);

export default AppNavigator;