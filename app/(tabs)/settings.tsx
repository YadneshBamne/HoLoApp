import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, StatusBar } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Feather } from '@expo/vector-icons';

export default function SettingsScreen() {
  const settingsOptions = [
    {
      title: 'Shop Information',
      icon: 'shopping-bag' as const,
      description: 'Manage your shop details',
      onPress: () => Alert.alert('Coming Soon', 'Shop information settings'),
    },
    {
      title: 'Notifications',
      icon: 'bell' as const,
      description: 'Configure notification preferences',
      onPress: () => Alert.alert('Coming Soon', 'Notification settings'),
    },
    {
      title: 'Payment Settings',
      icon: 'credit-card' as const,
      description: 'Manage payment methods',
      onPress: () => Alert.alert('Coming Soon', 'Payment settings'),
    },
    {
      title: 'Categories',
      icon: 'grid' as const,
      description: 'Manage product categories',
      onPress: () => Alert.alert('Coming Soon', 'Manage categories'),
    },
    {
      title: 'Help & Support',
      icon: 'help-circle' as const,
      description: 'Get help and contact support',
      onPress: () => Alert.alert('Coming Soon', 'Help & support'),
    },
  ];

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      
      {/* Gradient Background */}
      <LinearGradient
        colors={['#FFFFFF', '#FCE7F3', '#FDE2E4']}
        style={StyleSheet.absoluteFill}
      />

      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header */}
        <BlurView intensity={80} tint="light" style={styles.header}>
          <View style={styles.logoContainer}>
            <LinearGradient
              colors={['#D8A1A5', '#E8B4B8']}
              style={styles.logoGradient}
            >
              <Text style={styles.logoEmoji}>🧶</Text>
            </LinearGradient>
          </View>
          <Text style={styles.headerTitle}>Hooks On Loops</Text>
          <Text style={styles.headerSubtitle}>Seller Dashboard</Text>
        </BlurView>

        {/* Settings Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Settings</Text>
          {settingsOptions.map((option, index) => (
            <TouchableOpacity
              key={index}
              style={styles.settingItem}
              onPress={option.onPress}
              activeOpacity={0.7}
            >
              <View style={styles.settingLeft}>
                <View style={styles.iconContainer}>
                  <LinearGradient
                    colors={['rgba(216, 161, 165, 0.15)', 'rgba(216, 161, 165, 0.05)']}
                    style={styles.iconGradient}
                  >
                    <Feather name={option.icon} size={22} color="#D8A1A5" />
                  </LinearGradient>
                </View>
                <View style={styles.settingTextContainer}>
                  <Text style={styles.settingText}>{option.title}</Text>
                  <Text style={styles.settingDescription}>{option.description}</Text>
                </View>
              </View>
              <Feather name="chevron-right" size={20} color="#999" />
            </TouchableOpacity>
          ))}
        </View>

        {/* App Info Section */}
        {/* <View style={styles.section}>
          <Text style={styles.sectionTitle}>App Information</Text>
          <BlurView intensity={60} tint="light" style={styles.infoCard}>
            <View style={styles.infoRow}>
              <View style={styles.infoLeft}>
                <Feather name="info" size={18} color="#D8A1A5" />
                <Text style={styles.infoLabel}>Version</Text>
              </View>
              <Text style={styles.infoValue}>1.0.0</Text>
            </View>
            <View style={styles.infoDivider} />
            <View style={styles.infoRow}>
              <View style={styles.infoLeft}>
                <Feather name="box" size={18} color="#D8A1A5" />
                <Text style={styles.infoLabel}>Build</Text>
              </View>
              <Text style={styles.infoValue}>Beta</Text>
            </View>
            <View style={styles.infoDivider} />
            <View style={styles.infoRow}>
              <View style={styles.infoLeft}>
                <Feather name="calendar" size={18} color="#D8A1A5" />
                <Text style={styles.infoLabel}>Last Updated</Text>
              </View>
              <Text style={styles.infoValue}>Dec 2025</Text>
            </View>
          </BlurView>
        </View> */}

        {/* Danger Zone */}
        {/* <View style={styles.section}>
          <Text style={styles.sectionTitle}>Danger Zone</Text>
          <TouchableOpacity
            style={styles.dangerButton}
            onPress={() => Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Sign Out', style: 'destructive' }
            ])}
            activeOpacity={0.7}
          >
            <Feather name="log-out" size={20} color="#EF4444" />
            <Text style={styles.dangerButtonText}>Sign Out</Text>
          </TouchableOpacity>
        </View> */}

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>Made with</Text>
          <Text style={styles.footerHeart}>❤️</Text>
          <Text style={styles.footerText}>for crafters</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 120,
  },
  header: {
    paddingTop: 60,
    paddingBottom: 32,
    paddingHorizontal: 20,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(216, 161, 165, 0.1)',
    overflow: 'hidden',
  },
  logoContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    overflow: 'hidden',
    marginBottom: 16,
    shadowColor: '#D8A1A5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  logoGradient: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoEmoji: {
    fontSize: 40,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '900',
    color: '#000',
    marginBottom: 4,
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#666',
    fontWeight: '600',
  },
  section: {
    marginTop: 24,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#000',
    marginBottom: 12,
    letterSpacing: -0.5,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    padding: 16,
    borderRadius: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: 'rgba(216, 161, 165, 0.2)',
    shadowColor: '#D8A1A5',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    overflow: 'hidden',
    marginRight: 12,
  },
  iconGradient: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  settingTextContainer: {
    flex: 1,
  },
  settingText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#000',
    marginBottom: 2,
  },
  settingDescription: {
    fontSize: 13,
    color: '#666',
    fontWeight: '500',
  },
  infoCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.6)',
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(216, 161, 165, 0.2)',
    overflow: 'hidden',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  infoLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  infoLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
  },
  infoValue: {
    fontSize: 15,
    fontWeight: '700',
    color: '#D8A1A5',
  },
  infoDivider: {
    height: 1,
    backgroundColor: 'rgba(216, 161, 165, 0.1)',
  },
  dangerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.2)',
  },
  dangerButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#EF4444',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 40,
    paddingVertical: 20,
  },
  footerText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  footerHeart: {
    fontSize: 16,
  },
});
