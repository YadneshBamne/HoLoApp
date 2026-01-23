import { useState } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import AnimatedSplash from '../components/AnimatedSplash';

export default function RootLayout() {
  const [showSplash, setShowSplash] = useState(true);

  if (showSplash) {
    return <AnimatedSplash onFinish={() => setShowSplash(false)} />;
  }

  return (
    <>
      <StatusBar style="dark" translucent backgroundColor="transparent" />
      <Stack
        screenOptions={{
          headerShown: false,
          // Better for horizontal swipes
          animationDuration: 300,
          gestureEnabled: true,
          gestureDirection: 'horizontal',
          fullScreenGestureEnabled: true, // iOS full-screen back gesture
        }}
      >
        <Stack.Screen 
          name="(tabs)"
          options={{
            animation: 'fade',
          }}
        />
        <Stack.Screen 
          name="add-product"
          options={{
            presentation: 'modal',
            animation: 'slide_from_bottom',
            animationDuration: 400,
            gestureEnabled: true,
            gestureDirection: 'vertical',
            fullScreenGestureEnabled: true,
            // This ensures the slide down animation when closing
            animationTypeForReplace: 'pop',
          }}
        />
        <Stack.Screen 
          name="edit-product"
          options={{
            presentation: 'modal',
            animation: 'slide_from_bottom',
            animationDuration: 800,
            gestureEnabled: true,
            gestureDirection: 'vertical',
            fullScreenGestureEnabled: true,
            // This ensures the slide down animation when closing
            animationTypeForReplace: 'pop',
          }}
        />
      </Stack>
    </>
  );
}
