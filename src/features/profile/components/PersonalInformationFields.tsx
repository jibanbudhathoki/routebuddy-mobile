import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { useUnistyles } from "react-native-unistyles";
import { AppRefreshControl } from "../../../shared/components/AppRefreshControl";
import { styles } from "./personalInformationFields.styles";

import { FormInput } from "../../../shared/components/FormInput";

type PersonalInformationFieldsProps = {
  refreshing: boolean;
  onRefresh: () => void;
  photoUrl?: string | null;
  isPhotoBusy: boolean;
  photoProgress: "uploading" | "saving" | null;
  displayName: string;
  email: string;
  phone: string;
  cityName: string;
  isLoadingCities: boolean;
  homeTown: string;
  errors: Record<string, string>;
  onDisplayNameChange: (value: string) => void;
  onPhoneChange: (value: string) => void;
  onCityPress: () => void;
  onHomeTownChange: (value: string) => void;
  onChangePhoto: () => void;
};

export function PersonalInformationFields({
  refreshing,
  onRefresh,
  photoUrl,
  isPhotoBusy,
  photoProgress,
  displayName,
  email,
  phone,
  cityName,
  isLoadingCities,
  homeTown,
  errors,
  onDisplayNameChange,
  onPhoneChange,
  onCityPress,
  onHomeTownChange,
  onChangePhoto,
}: PersonalInformationFieldsProps) {
  const [isPhotoOpen, setIsPhotoOpen] = useState(false);
  const { theme } = useUnistyles();

  return (
    <KeyboardAwareScrollView
      style={styles.scrollView}
      bottomOffset={12}
      contentContainerStyle={styles.scrollContent}
      extraKeyboardSpace={88}
      keyboardShouldPersistTaps="handled"
      refreshControl={
        <AppRefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.sectionHeading}>
        <Text style={styles.sectionTitle}>Profile photo</Text>
        <Text style={styles.sectionDescription}>
          Help other RouteBuddy members recognize you.
        </Text>
      </View>
      <View style={styles.photoSection}>
        <View style={styles.photoContainer}>
          {photoUrl ? (
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="Open profile photo"
              onPress={() => setIsPhotoOpen(true)}
            >
              <Image
                source={{ uri: photoUrl }}
                style={styles.profilePhoto}
                accessibilityLabel="Profile photo"
              />
            </TouchableOpacity>
          ) : (
            <View style={[styles.profilePhoto, styles.photoFallback]}>
              <MaterialCommunityIcons
                name="account"
                size={38}
                color={theme.colors.text}
              />
            </View>
          )}
        </View>
        <View style={styles.photoActions}>
          <View style={styles.photoButtonsRow}>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="Change profile photo"
              accessibilityState={{ disabled: isPhotoBusy, busy: isPhotoBusy }}
              disabled={isPhotoBusy}
              onPress={onChangePhoto}
              style={[styles.changePhotoButton, isPhotoBusy && styles.disabled]}
            >
              <Text style={styles.changePhotoText}>
                {photoProgress === "uploading"
                  ? "Uploading..."
                  : photoProgress === "saving"
                    ? "Saving..."
                    : "Change Photo"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <Modal
        animationType="fade"
        transparent
        visible={isPhotoOpen}
        onRequestClose={() => setIsPhotoOpen(false)}
      >
        <View style={styles.photoModal}>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Close profile photo"
            style={styles.photoModalClose}
            onPress={() => setIsPhotoOpen(false)}
          >
            <MaterialCommunityIcons
              name="close"
              size={28}
              color={theme.colors.onPrimary}
            />
          </TouchableOpacity>
          {photoUrl ? (
            <Image
              source={{ uri: photoUrl }}
              style={styles.expandedPhoto}
              contentFit="contain"
              accessibilityLabel="Expanded profile photo"
            />
          ) : null}
        </View>
      </Modal>

      <View style={styles.divider} />

      <View style={styles.sectionHeading}>
        <Text style={styles.sectionTitle}>Personal details</Text>
        <Text style={styles.sectionDescription}>
          Keep your contact information up to date.
        </Text>
      </View>
      <FormInput
        label="Full name"
        accessibilityLabel="Full Name"
        placeholder="Full name"
        value={displayName}
        onChangeText={onDisplayNameChange}
        autoCapitalize="words"
        error={errors.displayName}
      />

      <FormInput
        label="Email address"
        icon="email-outline"
        placeholder="john.doe@email.com"
        value={email}
        keyboardType="email-address"
        autoCapitalize="none"
        editable={false}
        error={errors.email}
      />

      <FormInput
        label="Phone number"
        icon="phone-outline"
        placeholder="(204) 555-0123"
        value={phone}
        onChangeText={onPhoneChange}
        keyboardType="phone-pad"
        error={errors.phone}
      />

      <View style={styles.divider} />

      <View style={styles.sectionHeading}>
        <Text style={styles.sectionTitle}>Location</Text>
        <Text style={styles.sectionDescription}>
          Share where you live and where you call home.
        </Text>
      </View>
      <View style={styles.cityFieldContainer}>
        <Text style={styles.cityFieldLabel}>City</Text>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel={
            cityName ? `City, ${cityName}. Select to change.` : "Select city"
          }
          accessibilityState={{ disabled: isLoadingCities, busy: isLoadingCities }}
          disabled={isLoadingCities}
          onPress={onCityPress}
          style={styles.cityField}
        >
          <MaterialCommunityIcons
            name="map-marker-outline"
            size={20}
            color={theme.colors.text}
          />
          <Text
            numberOfLines={1}
            style={[styles.cityFieldValue, !cityName && styles.cityPlaceholder]}
          >
            {cityName || "Select your city"}
          </Text>
          {isLoadingCities ? (
            <ActivityIndicator size="small" color={theme.colors.text} />
          ) : (
            <MaterialCommunityIcons
              name="chevron-down"
              size={20}
              color={theme.colors.muted}
            />
          )}
        </TouchableOpacity>
      </View>
      <FormInput
        label="Hometown"
        icon="home-city-outline"
        placeholder="Enter your hometown"
        value={homeTown}
        onChangeText={onHomeTownChange}
        autoCapitalize="words"
        error={errors.homeTown}
      />
    </KeyboardAwareScrollView>
  );
}
