import React, { useState, useEffect } from 'react';
import { ActivityIndicator, View, Text } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../context/I18nContext';
import OnboardingScreen, { ONBOARDING_KEY } from '../screens/OnboardingScreen';
import LoginScreen from '../screens/LoginScreen';
import FeedScreen from '../screens/FeedScreen';
import PostDetailScreen from '../screens/PostDetailScreen';
import ActionWebViewScreen from '../screens/ActionWebViewScreen';
import CreateCampaignScreen from '../screens/CreateCampaignScreen';
import MyCampaignsScreen from '../screens/MyCampaignsScreen';
import ProfileScreen from '../screens/ProfileScreen';
import AdminScreen from '../screens/AdminScreen';
import WebViewDebugScreen from '../screens/WebViewDebugScreen';
import RetentionChecker from '../components/RetentionChecker';
import { colors } from '../theme';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const stackOptions = {
  headerStyle: { backgroundColor: colors.bg },
  headerTintColor: colors.text,
  headerTitleStyle: { fontWeight: '600' },
  headerShadowVisible: false,
  contentStyle: { backgroundColor: colors.bg },
};

function TabIcon({ emoji, focused }) {
  return (
    <Text style={{ fontSize: 22, opacity: focused ? 1 : 0.5 }}>{emoji}</Text>
  );
}

function FeedStack({ t }) {
  return (
    <Stack.Navigator screenOptions={stackOptions}>
      <Stack.Screen name="Feed" component={FeedScreen} options={{ headerShown: false }} />
      <Stack.Screen name="PostDetail" component={PostDetailScreen} options={{ title: t('postDetail.howToComplete'), headerBackTitle: t('common.back') }} />
      <Stack.Screen name="ActionWebView" component={ActionWebViewScreen} options={{ title: t('webview.openHere'), headerBackTitle: t('common.back') }} />
    </Stack.Navigator>
  );
}

function GrowStack({ t }) {
  return (
    <Stack.Navigator screenOptions={stackOptions}>
      <Stack.Screen name="MyCampaigns" component={MyCampaignsScreen} options={{ title: t('myCampaigns.title') }} />
      <Stack.Screen name="CreateCampaign" component={CreateCampaignScreen} options={{ title: t('createCampaign.title'), headerBackTitle: t('common.back') }} />
    </Stack.Navigator>
  );
}

function ProfileStack({ t, isAdmin }) {
  return (
    <Stack.Navigator screenOptions={stackOptions}>
      <Stack.Screen name="Profile" component={ProfileScreen} options={{ title: t('profile.title') }} />
      {isAdmin && (
        <Stack.Screen name="Admin" component={AdminScreen} options={{ title: t('admin.title'), headerBackTitle: t('common.back') }} />
      )}
      {(isAdmin || __DEV__) && (
        // Owner-gated in RELEASE, always present in DEV. It shows raw Instagram
        // request URLs, so a normal user should never reach it — but it is needed
        // every time Instagram changes an endpoint, not once, so it ships rather
        // than being a throwaway. __DEV__ is compiled out of release bundles, so
        // this cannot leak the screen to users.
        <Stack.Screen name="WebViewDebug" component={WebViewDebugScreen}
          options={{ title: 'WebView debug', headerBackTitle: t('common.back') }} />
      )}
    </Stack.Navigator>
  );
}

function MainTabs({ t, isAdmin }) {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          borderTopWidth: 0.5,
          height: 60,
          paddingBottom: 8,
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600', marginTop: -2 },
      }}
    >
      <Tab.Screen
        name="TasksTab"
        options={{
          tabBarLabel: t('tabs.home'),
          tabBarIcon: ({ focused }) => <TabIcon emoji="📋" focused={focused} />,
        }}
      >
        {() => <FeedStack t={t} />}
      </Tab.Screen>

      <Tab.Screen
        name="GrowTab"
        options={{
          tabBarLabel: t('tabs.grow'),
          tabBarIcon: ({ focused }) => <TabIcon emoji="📈" focused={focused} />,
        }}
      >
        {() => <GrowStack t={t} />}
      </Tab.Screen>

      <Tab.Screen
        name="ProfileTab"
        options={{
          tabBarLabel: t('tabs.profile'),
          tabBarIcon: ({ focused }) => <TabIcon emoji="👤" focused={focused} />,
        }}
      >
        {() => <ProfileStack t={t} isAdmin={isAdmin} />}
      </Tab.Screen>
    </Tab.Navigator>
  );
}

function AuthStack() {
  return (
    <Stack.Navigator screenOptions={stackOptions}>
      <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
    </Stack.Navigator>
  );
}

export default function AppNavigator() {
  const { user, loading } = useAuth();
  const { t } = useI18n();
  const [onboarded, setOnboarded] = useState(null);

  useEffect(() => {
    AsyncStorage.getItem(ONBOARDING_KEY).then(val => setOnboarded(val === 'true'));
  }, []);

  if (loading || onboarded === null) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.bg }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!onboarded) {
    return <OnboardingScreen onDone={() => setOnboarded(true)} />;
  }

  if (!user) return <AuthStack />;

  return (
    <>
      <MainTabs t={t} isAdmin={user.role === 'owner'} />
      {/* Off-screen retention re-check. Runs once per app open, silently. */}
      <RetentionChecker />
    </>
  );
}
