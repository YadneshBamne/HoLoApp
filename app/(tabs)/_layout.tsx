import { Tabs } from 'expo-router';
import { View, StyleSheet, Platform, TouchableOpacity, Dimensions } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { 
  useAnimatedStyle, 
  withSpring,
  useSharedValue,
  withTiming
} from 'react-native-reanimated';
import { useEffect } from 'react';

const { width } = Dimensions.get('window');
const TAB_WIDTH = (width - 60) / 3;

function FloatingTabBar({ state, descriptors, navigation }: any) {
  const translateX = useSharedValue(0);

  useEffect(() => {
    translateX.value = withSpring(state.index * TAB_WIDTH, {
      damping: 15,
      stiffness: 90,
    });
  }, [state.index]);

  const indicatorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  return (
    <View style={styles.floatingContainer}>
      <BlurView intensity={120} tint="light" style={styles.floatingTabBar}>
        {/* Animated Indicator */}
        <Animated.View style={[styles.indicator, indicatorStyle]}>
          <LinearGradient
            colors={['rgba(216, 161, 165, 0.3)', 'rgba(216, 161, 165, 0.1)']}
            style={styles.indicatorGradient}
          />
        </Animated.View>

        {/* Tab Buttons */}
        {state.routes.map((route: any, index: number) => {
          const { options } = descriptors[route.key];
          const isFocused = state.index === index;

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          return (
            <TouchableOpacity
              key={route.key}
              onPress={onPress}
              style={styles.floatingTabButton}
              activeOpacity={0.7}
            >
              <Animated.View style={[isFocused && styles.activeFloatingIcon]}>
                {options.tabBarIcon?.({ 
                  color: isFocused ? '#D8A1A5' : '#999', 
                  size: isFocused ? 30 : 24
                })}
              </Animated.View>
            </TouchableOpacity>
          );
        })}
      </BlurView>
    </View>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      tabBar={(props) => <FloatingTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#D8A1A5',
        tabBarInactiveTintColor: '#999',
        tabBarStyle: {
          backgroundColor: 'rgba(255, 255, 255, 0.9)',
          borderTopWidth: 1,
          borderTopColor: 'rgba(216, 161, 165, 0.2)',
          paddingBottom: Platform.OS === 'android' ? 20 : 8,
          paddingTop: 8,
          height: Platform.OS === 'android' ? 88 : 68,
          position: 'absolute',
        },
        // ... rest of your config
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          tabBarIcon: ({ color, size }) => (
            <Feather name="package" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="orders"
        options={{
          tabBarIcon: ({ color, size }) => (
            <Feather name="shopping-bag" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          tabBarIcon: ({ color, size }) => (
            <Feather name="settings" size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  floatingContainer: {
    position: 'absolute',
    bottom: 30,
    left: 30,
    right: 30,
    height: 70,
  },
  floatingTabBar: {
    flexDirection: 'row',
    height: '100%',
    borderRadius: 35,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(216, 161, 165, 0.2)',
    shadowColor: '#D8A1A5',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 10,
  },
  indicator: {
    position: 'absolute',
    width: TAB_WIDTH,
    height: '100%',
  },
  indicatorGradient: {
    width: '100%',
    height: '100%',
    borderRadius: 35,
  },
  floatingTabButton: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  activeFloatingIcon: {
    transform: [{ scale: 1.15 }],
  },
});