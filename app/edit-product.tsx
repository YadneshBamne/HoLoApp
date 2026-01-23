import { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  FlatList,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Feather } from '@expo/vector-icons';
import { Picker } from '@react-native-picker/picker';
import { supabase } from '../lib/supabase';
import { Category, Product } from '../lib/types';

export default function EditProductScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [product, setProduct] = useState<Product | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    categoryId: '',
    imageUris: [] as string[],
    isFeatured: false,
  });

  useEffect(() => {
    fetchCategories();
    fetchProduct();
  }, []);

  const fetchCategories = async () => {
    try {
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .order('name');

      if (error) throw error;
      setCategories(data || []);
    } catch (error: any) {
      Alert.alert('Error', error.message);
    }
  };

  const fetchProduct = async () => {
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*, product_images(image_url, position)')
        .eq('id', id)
        .single();

      if (error) throw error;
      
      setProduct(data);
      
      // Get all existing images
      const existingImages = data.product_images?.map((img: any) => img.image_url) || [];
      if (existingImages.length === 0 && data.image_url) {
        existingImages.push(data.image_url);
      }

      setFormData({
        name: data.name,
        description: data.description || '',
        price: data.price.toString(),
        categoryId: data.category_id || '',
        imageUris: existingImages,
        isFeatured: data.is_featured,
      });
    } catch (error: any) {
      Alert.alert('Error', error.message);
      router.back();
    }
  };

  const pickImages = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please allow access to your photos');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
      allowsMultipleSelection: true,
    });

    if (!result.canceled && result.assets) {
      const newUris = result.assets.map(asset => asset.uri);
      setFormData({ ...formData, imageUris: [...formData.imageUris, ...newUris] });
    }
  };

  const removeImage = (index: number) => {
    const newUris = formData.imageUris.filter((_, i) => i !== index);
    setFormData({ ...formData, imageUris: newUris });
  };

  const uploadImage = async (uri: string) => {
    try {
      const fileExt = uri.split('.').pop()?.toLowerCase() || 'jpg';
      const fileName = `${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`;
      const filePath = `products/${fileName}`;

      const response = await fetch(uri);
      const blob = await response.blob();
      
      const arrayBuffer = await new Promise<ArrayBuffer>((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as ArrayBuffer);
        reader.onerror = reject;
        reader.readAsArrayBuffer(blob);
      });

      const { error: uploadError } = await supabase.storage
        .from('product-images')
        .upload(filePath, arrayBuffer, {
          contentType: `image/${fileExt}`,
          upsert: false,
        });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('product-images')
        .getPublicUrl(filePath);

      return publicUrl;
    } catch (error: any) {
      throw error;
    }
  };

  const handleSubmit = async () => {
    if (!formData.name || !formData.price) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    if (formData.imageUris.length === 0) {
      Alert.alert('Error', 'Please add at least one image');
      return;
    }

    setLoading(true);

    try {
      // Upload new images (ones that don't start with http)
      const uploadPromises = formData.imageUris.map(async (uri) => {
        if (uri.startsWith('http')) {
          return uri; // Keep existing URL
        }
        return await uploadImage(uri); // Upload new image
      });

      const imageUrls = await Promise.all(uploadPromises);

      // Update product
      const { error: updateError } = await supabase
        .from('products')
        .update({
          name: formData.name,
          description: formData.description || null,
          price: parseFloat(formData.price),
          category_id: formData.categoryId || null,
          image_url: imageUrls[0],
          is_featured: formData.isFeatured,
        })
        .eq('id', id);

      if (updateError) throw updateError;

      // Delete all old product images
      await supabase
        .from('product_images')
        .delete()
        .eq('product_id', id);

      // Insert new product images
      const imageRecords = imageUrls.map((url, index) => ({
        product_id: id as string,
        image_url: url,
        position: index,
      }));

      const { error: imagesError } = await supabase
        .from('product_images')
        .insert(imageRecords);

      if (imagesError) throw imagesError;

      Alert.alert('Success', 'Product updated successfully!');
      router.back();
    } catch (error: any) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  if (!product) {
    return (
      <LinearGradient
        colors={['#FFFFFF', '#FCE7F3', '#FDE2E4']}
        style={styles.centered}
      >
        <ActivityIndicator size="large" color="#D8A1A5" />
        <Text style={styles.loadingText}>Loading product...</Text>
      </LinearGradient>
    );
  }

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={0}
    >
      {/* Gradient Background */}
      <LinearGradient
        colors={['#FFFFFF', '#FCE7F3', '#FDE2E4']}
        style={StyleSheet.absoluteFill}
      />

      {/* Header */}
      <BlurView intensity={80} tint="light" style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Feather name="arrow-left" size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit Product</Text>
        <View style={styles.headerRight} />
      </BlurView>

      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.form}>
          {/* Images Section */}
          <View style={styles.section}>
            <View style={styles.labelContainer}>
              <Feather name="image" size={18} color="#D8A1A5" />
              <Text style={styles.label}>
                Product Images ({formData.imageUris.length})
              </Text>
            </View>
            
            {formData.imageUris.length > 0 && (
              <FlatList
                horizontal
                data={formData.imageUris}
                keyExtractor={(item, index) => index.toString()}
                renderItem={({ item, index }) => (
                  <View style={styles.imageContainer}>
                    <Image source={{ uri: item }} style={styles.thumbnailImage} />
                    <TouchableOpacity
                      style={styles.removeButton}
                      onPress={() => removeImage(index)}
                    >
                      <Feather name="x" size={14} color="#fff" />
                    </TouchableOpacity>
                    <BlurView intensity={80} tint="dark" style={styles.imageNumber}>
                      <Text style={styles.imageNumberText}>{index + 1}</Text>
                    </BlurView>
                  </View>
                )}
                contentContainerStyle={styles.imageList}
                showsHorizontalScrollIndicator={false}
              />
            )}

            <TouchableOpacity 
              style={styles.addImageButton} 
              onPress={pickImages}
              activeOpacity={0.7}
            >
              <View style={styles.addImageContent}>
                <Feather name="plus" size={24} color="#D8A1A5" />
                <Text style={styles.addImageButtonText}>
                  {formData.imageUris.length === 0 ? 'Add Images' : 'Add More Images'}
                </Text>
              </View>
            </TouchableOpacity>
          </View>

          {/* Product Name */}
          <View style={styles.section}>
            <View style={styles.labelContainer}>
              <Feather name="tag" size={18} color="#D8A1A5" />
              <Text style={styles.label}>Product Name</Text>
              <Text style={styles.required}>*</Text>
            </View>
            <BlurView intensity={40} tint="light" style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                value={formData.name}
                onChangeText={(text) => setFormData({ ...formData, name: text })}
                placeholder="e.g., Crochet Teddy Bear"
                placeholderTextColor="#999"
              />
            </BlurView>
          </View>

          {/* Category */}
          <View style={styles.section}>
            <View style={styles.labelContainer}>
              <Feather name="grid" size={18} color="#D8A1A5" />
              <Text style={styles.label}>Category</Text>
            </View>
            <BlurView intensity={40} tint="light" style={styles.pickerContainer}>
              <Picker
                selectedValue={formData.categoryId}
                onValueChange={(value) => setFormData({ ...formData, categoryId: value })}
                style={styles.picker}
              >
                {categories.map((cat) => (
                  <Picker.Item key={cat.id} label={cat.name} value={cat.id} />
                ))}
              </Picker>
            </BlurView>
          </View>

          {/* Description */}
          <View style={styles.section}>
            <View style={styles.labelContainer}>
              <Feather name="align-left" size={18} color="#D8A1A5" />
              <Text style={styles.label}>Description</Text>
            </View>
            <BlurView intensity={40} tint="light" style={styles.inputContainer}>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={formData.description}
                onChangeText={(text) => setFormData({ ...formData, description: text })}
                placeholder="Describe your product..."
                placeholderTextColor="#999"
                multiline
                numberOfLines={4}
              />
            </BlurView>
          </View>

          {/* Price */}
          <View style={styles.section}>
            <View style={styles.labelContainer}>
              <Feather name="dollar-sign" size={18} color="#D8A1A5" />
              <Text style={styles.label}>Price (₹)</Text>
              <Text style={styles.required}>*</Text>
            </View>
            <BlurView intensity={40} tint="light" style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                value={formData.price}
                onChangeText={(text) => setFormData({ ...formData, price: text })}
                placeholder="0.00"
                placeholderTextColor="#999"
                keyboardType="decimal-pad"
              />
            </BlurView>
          </View>

          {/* Featured Checkbox */}
          <TouchableOpacity
            style={styles.checkbox}
            onPress={() => setFormData({ ...formData, isFeatured: !formData.isFeatured })}
            activeOpacity={0.7}
          >
            <View style={[styles.checkboxBox, formData.isFeatured && styles.checkboxChecked]}>
              {formData.isFeatured && (
                <LinearGradient
                  colors={['#D8A1A5', '#E8B4B8']}
                  style={styles.checkboxGradient}
                >
                  <Feather name="check" size={16} color="#fff" />
                </LinearGradient>
              )}
            </View>
            <View style={styles.checkboxTextContainer}>
              <Text style={styles.checkboxLabel}>Mark as Featured Product</Text>
              <Text style={styles.checkboxSubtext}>
                Featured products appear on the home page
              </Text>
            </View>
          </TouchableOpacity>

          {/* Submit Button */}
          <TouchableOpacity
            style={styles.submitButton}
            onPress={handleSubmit}
            disabled={loading}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={loading ? ['#999', '#888'] : ['#D8A1A5', '#E8B4B8']}
              style={styles.submitGradient}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <Feather name="save" size={20} color="#fff" />
                  <Text style={styles.submitButtonText}>Update Product</Text>
                </>
              )}
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#D8A1A5',
    marginTop: 16,
    fontWeight: '600',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 60,
    paddingBottom: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(216, 161, 165, 0.1)',
    overflow: 'hidden',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(216, 161, 165, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#000',
    letterSpacing: -0.5,
  },
  headerRight: {
    width: 40,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  form: {
    padding: 16,
  },
  section: {
    marginBottom: 24,
  },
  labelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  label: {
    fontSize: 16,
    fontWeight: '700',
    color: '#000',
  },
  required: {
    fontSize: 16,
    fontWeight: '700',
    color: '#EF4444',
  },
  inputContainer: {
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(216, 161, 165, 0.2)',
  },
  input: {
    padding: 16,
    fontSize: 16,
    color: '#000',
    fontWeight: '500',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  imageList: {
    paddingBottom: 16,
    marginTop: 10
  },
  imageContainer: {
    marginRight: 12,
    position: 'relative',
  },
  thumbnailImage: {
    width: 120,
    height: 120,
    borderRadius: 16,
  },
  removeButton: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: '#EF4444',
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  imageNumber: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  imageNumberText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '900',
  },
  addImageButton: {
    backgroundColor: 'rgba(216, 161, 165, 0.1)',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(216, 161, 165, 0.3)',
    borderStyle: 'dashed',
  },
  addImageContent: {
    alignItems: 'center',
    gap: 8,
  },
  addImageButtonText: {
    fontSize: 16,
    color: '#D8A1A5',
    fontWeight: '700',
  },
  pickerContainer: {
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(216, 161, 165, 0.2)',
  },
  picker: {
    height: 50,
  },
  checkbox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(216, 161, 165, 0.05)',
    padding: 16,
    borderRadius: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: 'rgba(216, 161, 165, 0.2)',
  },
  checkboxBox: {
    width: 28,
    height: 28,
    borderWidth: 2,
    borderColor: '#D8A1A5',
    borderRadius: 8,
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    borderColor: 'transparent',
  },
  checkboxGradient: {
    width: '100%',
    height: '100%',
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxTextContainer: {
    flex: 1,
  },
  checkboxLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: '#000',
    marginBottom: 2,
  },
  checkboxSubtext: {
    fontSize: 13,
    color: '#666',
    fontWeight: '500',
  },
  submitButton: {
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#D8A1A5',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  submitGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    padding: 18,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
});
