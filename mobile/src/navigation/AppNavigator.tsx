import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useAuthStore } from '../store/authStore';
import { useTranslation } from 'react-i18next';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

// Import screens (we'll create these next)
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';
import WardrobeScreen from '../screens/wardrobe/WardrobeScreen';
import AddClothesScreen from '../screens/wardrobe/AddClothesScreen';
import ClothesDetailScreen from '../screens/wardrobe/ClothesDetailScreen';
import DailyScreen from '../screens/daily/DailyScreen';
import CreateOutfitScreen from '../screens/daily/CreateOutfitScreen';
import StatisticsScreen from '../screens/statistics/StatisticsScreen';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

// Main tabs for authenticated users
const MainTabs = () => {
    const { t } = useTranslation();

    return (
        <Tab.Navigator
            screenOptions={({ route }) => ({
                tabBarIcon: ({ focused, color, size }) => {
                    let iconName: string;

                    if (route.name === 'WardrobeTab') {
                        iconName = focused ? 'hanger' : 'hanger';
                    } else if (route.name === 'DailyTab') {
                        iconName = focused ? 'calendar-today' : 'calendar-outline';
                    } else if (route.name === 'StatisticsTab') {
                        iconName = focused ? 'chart-bar' : 'chart-bar';
                    } else {
                        iconName = 'help';
                    }

                    return <Icon name={iconName} size={size} color={color} />;
                },
                tabBarActiveTintColor: '#6200ee',
                tabBarInactiveTintColor: 'gray',
                headerShown: false
            })}
        >
            <Tab.Screen
                name="WardrobeTab"
                component={WardrobeStack}
                options={{ tabBarLabel: t('wardrobe.title') }}
            />
            <Tab.Screen
                name="DailyTab"
                component={DailyStack}
                options={{ tabBarLabel: t('daily.title') }}
            />
            <Tab.Screen
                name="StatisticsTab"
                component={StatisticsScreen}
                options={{ tabBarLabel: t('statistics.title') }}
            />
        </Tab.Navigator>
    );
};

// Wardrobe stack
const WardrobeStack = () => {
    return (
        <Stack.Navigator>
            <Stack.Screen
                name="Wardrobe"
                component={WardrobeScreen}
                options={{ headerShown: false }}
            />
            <Stack.Screen
                name="AddClothes"
                component={AddClothesScreen}
                options={{ title: 'Add Clothes' }}
            />
            <Stack.Screen
                name="ClothesDetail"
                component={ClothesDetailScreen}
                options={{ title: 'Details' }}
            />
        </Stack.Navigator>
    );
};

// Daily stack
const DailyStack = () => {
    return (
        <Stack.Navigator>
            <Stack.Screen
                name="Daily"
                component={DailyScreen}
                options={{ headerShown: false }}
            />
            <Stack.Screen
                name="CreateOutfit"
                component={CreateOutfitScreen}
                options={{ title: 'Create Outfit' }}
            />
        </Stack.Navigator>
    );
};

// Auth stack
const AuthStack = () => {
    return (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
        </Stack.Navigator>
    );
};

// Main navigator
const AppNavigator = () => {
    const { isAuthenticated, isLoading, loadAuth } = useAuthStore();

    useEffect(() => {
        loadAuth();
    }, []);

    if (isLoading) {
        return null; // Or a loading screen
    }

    return (
        <NavigationContainer>
            {isAuthenticated ? <MainTabs /> : <AuthStack />}
        </NavigationContainer>
    );
};

export default AppNavigator;
