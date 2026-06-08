import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, SafeAreaView, Pressable, TextInput, Text } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { ChevronLeft, Calendar, User, MapPin } from 'lucide-react-native';
import { Typography } from '../../components/Typography';
import { Button } from '../../components/Button';
import { Colors, Spacing, BorderRadius, Shadows } from '../../constants/Theme';
import { useBookingStore } from '../../store/useBookingStore';
import { useAuthStore } from '../../store/useAuthStore';
import { NetworkImage } from '../../components/NetworkImage';

export default function ServiceBookingFlowScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  // Param structure updated to receive direct service info from Detail screen
  const { categoryId, categoryName, selectedServiceId, selectedServiceTitle, selectedServicePrice, selectedServiceImage } = route.params || {};
  
  const addBooking = useBookingStore((state) => state.addBooking);
  const { isLoading, error: bookingError } = useBookingStore();
  const { user } = useAuthStore();

  const [step, setStep] = useState(selectedServiceId ? 2 : 1);
  const [selectedService, setSelectedService] = useState<any>(selectedServiceId ? {
    id: selectedServiceId,
    title: selectedServiceTitle,
    price: selectedServicePrice,
    image: selectedServiceImage,
  } : null);
  
  // Form State
  const [name, setName] = useState(user?.fullName || '');
  const [phone, setPhone] = useState(user?.email?.split('@')[0] || ''); // Hack since phone is email prefix in our mock registration
  const [address, setAddress] = useState('');
  const [date, setDate] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);

  const handleServiceSelect = (service: any) => {
    setSelectedService(service);
    setStep(2);
  };

  const handleSubmit = async () => {
    if (!name || !phone || !address || !date) {
      setLocalError('Please fill all details');
      return;
    }
    setLocalError(null);

    try {
      await addBooking({
        type: 'Service',
        title: selectedService.title,
        subtitle: categoryName,
        customerName: name,
        phone: phone,
        address: address,
        date: date,
        price: selectedService.price,
      }, selectedService.id, user?.id || 1);

      navigation.navigate('GeneralBookingSuccess', {
        title: selectedService.title,
        date: date,
        address: address,
      });
    } catch (e: any) {
       // Handled by store error
    }
  };

  const displayError = localError || bookingError;

  const renderStep1 = () => (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.listContainer}>
      <Typography variant="h3" weight="800" style={styles.stepTitle}>Select Subcategory</Typography>
      {/* If coming here without a pre-selected service, we'd map services here.
          Currently bypassed because we start at step 2 from Detail Screen. */}
      <View style={{padding: 20}}>
        <Typography variant="body1">Please select a service from the details screen first.</Typography>
      </View>
    </ScrollView>
  );

  const renderStep2 = () => (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.formContainer}>
      {selectedService && (
        <View style={styles.selectedHeader}>
          <NetworkImage source={{ uri: selectedService.image }} style={styles.smallImage} resizeMode="cover" />
          <View style={{ marginLeft: Spacing.md }}>
            <Typography variant="body1" weight="800">{selectedService.title}</Typography>
            <Typography variant="tiny" color={Colors.light.textSecondary}>{categoryName || 'Service'}</Typography>
          </View>
        </View>
      )}

      <Typography variant="h3" weight="800" style={styles.stepTitle}>Booking Details</Typography>
      
      {displayError && (
        <Text style={{color: 'red', marginBottom: 16}}>{displayError}</Text>
      )}

      <View style={styles.inputGroup}>
        <View style={styles.inputLabel}>
          <User size={18} color={Colors.light.primary} />
          <Typography variant="body2" weight="700" style={{ marginLeft: 8 }}>Your Name</Typography>
        </View>
        <TextInput 
          style={styles.input}
          placeholder="Enter your full name"
          value={name}
          onChangeText={(txt) => {setName(txt); setLocalError(null);}}
        />
      </View>

      <View style={styles.inputGroup}>
        <View style={styles.inputLabel}>
          <Typography variant="body2" weight="700" style={{ marginLeft: 8 }}>Phone Number</Typography>
        </View>
        <TextInput 
          style={styles.input}
          placeholder="Enter 10-digit phone number"
          value={phone}
          onChangeText={(txt) => {setPhone(txt); setLocalError(null);}}
          keyboardType="phone-pad"
          maxLength={10}
        />
      </View>

      <View style={styles.inputGroup}>
        <View style={styles.inputLabel}>
          <Calendar size={18} color={Colors.light.primary} />
          <Typography variant="body2" weight="700" style={{ marginLeft: 8 }}>Preferred Date</Typography>
        </View>
        <TextInput 
          style={styles.input}
          placeholder="YYYY-MM-DD"
          value={date}
          onChangeText={(txt) => {setDate(txt); setLocalError(null);}}
        />
        <Typography variant="tiny" color={Colors.light.textMuted} style={{marginTop: 4}}>Format: YYYY-MM-DD for backend parsing</Typography>
      </View>

      <View style={styles.inputGroup}>
        <View style={styles.inputLabel}>
          <MapPin size={18} color={Colors.light.primary} />
          <Typography variant="body2" weight="700" style={{ marginLeft: 8 }}>Service Address</Typography>
        </View>
        <TextInput 
          style={[styles.input, styles.textArea]}
          placeholder="Enter complete address for service"
          multiline
          numberOfLines={3}
          value={address}
          onChangeText={(txt) => {setAddress(txt); setLocalError(null);}}
        />
      </View>

      <View style={styles.priceSummary}>
        <Typography variant="body2" color={Colors.light.textSecondary}>Total Amount</Typography>
        <Typography variant="h2" weight="900" color={Colors.light.primary}>₹{selectedService?.price || 0}</Typography>
      </View>

      <Button 
        title="Confirm Booking" 
        onPress={handleSubmit}
        size="lg"
        loading={isLoading}
        style={styles.submitBtn}
      />
    </ScrollView>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <Pressable 
          style={styles.backBtn} 
          onPress={() => navigation.goBack()}
        >
          <ChevronLeft color={Colors.light.text} size={24} />
        </Pressable>
        <View style={styles.headerTitle}>
          <Typography variant="h3" weight="800">Booking</Typography>
          <Typography variant="tiny" color={Colors.light.textSecondary}>
            Final Step
          </Typography>
        </View>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.progressBar}>
        <View style={[styles.progress, { width: '100%' }]} />
      </View>

      {step === 1 ? renderStep1() : renderStep2()}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.light.white },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.lg,
  },
  headerTitle: { alignItems: 'center' },
  backBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: Colors.light.surface,
    justifyContent: 'center', alignItems: 'center',
  },
  progressBar: {
    height: 4,
    backgroundColor: Colors.light.surface,
    width: '100%',
  },
  progress: {
    height: '100%',
    backgroundColor: Colors.light.primary,
  },
  stepTitle: {
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.lg,
  },
  listContainer: { paddingBottom: Spacing.xxl },
  formContainer: { paddingHorizontal: Spacing.xl, paddingBottom: Spacing.xxl },
  selectedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.surface,
    padding: Spacing.md,
    borderRadius: BorderRadius.xl,
    marginTop: Spacing.md,
    borderWidth: 1, borderColor: Colors.light.borderLight,
  },
  smallImage: {
    width: 50, height: 50, borderRadius: BorderRadius.md,
  },
  inputGroup: { marginBottom: Spacing.xl },
  inputLabel: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.sm },
  input: {
    backgroundColor: Colors.light.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    fontSize: 15,
    color: Colors.light.text,
    borderWidth: 1, borderColor: Colors.light.borderLight,
  },
  textArea: { height: 100, textAlignVertical: 'top' },
  priceSummary: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.lg,
    borderTopWidth: 1,
    borderTopColor: Colors.light.borderLight,
    marginTop: Spacing.md,
  },
  submitBtn: { marginTop: Spacing.lg },
});
