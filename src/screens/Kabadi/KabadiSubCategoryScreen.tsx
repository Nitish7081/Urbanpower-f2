import React, { useEffect, useState } from 'react';
import { View, StyleSheet, ScrollView, SafeAreaView, Pressable, Alert } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ChevronLeft } from 'lucide-react-native';
import { Typography } from '../../components/Typography';
import { Colors, Spacing, BorderRadius, Shadows } from '../../constants/Theme';
import { kabadiService } from '../../services/kabadiService';
import { RootStackParamList } from '../../navigation/Types';

type KabadiSubCategoryRouteProp = RouteProp<RootStackParamList, 'KabadiSubCategory'>;
type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function KabadiSubCategoryScreen() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<KabadiSubCategoryRouteProp>();
  const { categoryId, categoryName } = route.params;

  const [subCategories, setSubCategories] = useState([] as any[]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    console.log('Fetching sub-categories for categoryId:', categoryId);
    const fetch = async () => {
      setLoading(true);
      try {
        const res = await kabadiService.getRates();
        console.log('API response from getRates:', res);
        if (res.success && Array.isArray(res.data)) {
          const filtered = res.data.filter(sc => sc.categoryId === categoryId || sc.category?.id === categoryId);
          console.log('Filtered sub-categories:', filtered);
          if (filtered.length === 0) {
            // Fallback to mock data if backend returns none
            // Import mock data
            // Note: dynamic import to avoid circular dependencies
            // We'll require here
            // eslint-disable-next-line @typescript-eslint/no-var-requires
            const { KABADI_ITEMS } = require('../../constants/MockData');
            const mockCategory = KABADI_ITEMS.find(c => c.id === categoryId);
            const mockSubs = mockCategory?.subcategories?.map(sc => ({
              id: sc.id,
              name: sc.title,
              pricePerKg: sc.price,
              category: { id: categoryId, name: mockCategory.title }
            })) || [];
            setSubCategories(mockSubs);
          } else {
            // Normalize API data shape to match UI expectations
            const normalized = filtered.map(sc => ({
              id: sc.id,
              name: sc.name,
              pricePerKg: sc.price || sc.pricePerKg,
              category: sc.category || { id: sc.categoryId }
            }));
            setSubCategories(normalized);
          }
        }
      } catch (e) {
        Alert.alert('Error', 'Failed to load sub-categories');
        console.error('Error loading sub-categories', e);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [categoryId]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <Pressable style={styles.iconBtn} onPress={() => navigation.goBack()}>
          <ChevronLeft color={Colors.light.text} size={24} />
        </Pressable>
        <Typography variant="h3" weight="700">{categoryName}</Typography>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <View style={styles.grid}>
          {subCategories.map(sub => (
            <Pressable
              key={sub.id}
              style={styles.subCard}
              onPress={() => {
                console.log('Subcategory selected:', sub);
                navigation.navigate('KabadiForm', {
                  categoryId,
                  subCategoryId: sub.id,
                  categoryName,
                  subcategoryName: sub.name,
                });
              }}
            >
              <Typography variant="body1" weight="700">{sub.name}</Typography>
              <Typography variant="body2" color={Colors.light.primary} weight="800">
                ₹{sub.pricePerKg}/kg
              </Typography>
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.light.white },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.borderLight,
  },
  iconBtn: { width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center' },
  content: { padding: Spacing.lg },
  grid: { gap: Spacing.md },
  subCard: {
    backgroundColor: Colors.light.surface,
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.light.borderLight,
  },
});
