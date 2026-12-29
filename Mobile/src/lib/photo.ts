import { File } from "expo-file-system";
import * as ImagePicker from "expo-image-picker";
import { Alert, Platform, type AlertButton } from "react-native";
import { api } from "./api";

/** Uploads a picked photo and returns its image URL. */
export async function uploadPhoto(uri: string): Promise<string> {
  const file = new File(uri);
  if (file.size > 4 * 1024 * 1024) throw new Error("Image must be 4 MB or smaller");
  const form = new FormData();
  form.append("file", file as unknown as Blob);
  return (await api<{ url: string }>("/api/uploads", "POST", form)).url;
}

async function pick(source: "camera" | "gallery") {
  const options: ImagePicker.ImagePickerOptions = { mediaTypes: "images", allowsEditing: true, aspect: [1, 1], quality: 0.7 };
  if (source === "gallery") return ImagePicker.launchImageLibraryAsync(options);
  const { granted } = await ImagePicker.requestCameraPermissionsAsync();
  if (!granted) throw new Error("Allow camera access for MyGenie in your phone's settings to take a photo.");
  return ImagePicker.launchCameraAsync(options);
}

/** Asks where the new profile photo should come from. `onChange` gets "" to remove it. */
export function choosePhoto(hasPhoto: boolean, onChange: (getUrl: () => Promise<string | null>) => void) {
  const from = (source: "camera" | "gallery") => () =>
    onChange(async () => {
      const result = await pick(source);
      return result.canceled ? null : uploadPhoto(result.assets[0].uri);
    });
  const buttons: AlertButton[] = [
    { text: "Take photo", onPress: from("camera") },
    { text: "Upload from gallery", onPress: from("gallery") },
  ];
  if (hasPhoto) buttons.push({ text: "Remove photo", style: "destructive", onPress: () => onChange(async () => "") });
  // Android shows at most three buttons; tapping outside cancels there.
  if (Platform.OS === "ios") buttons.push({ text: "Cancel", style: "cancel" });
  Alert.alert("Profile photo", undefined, buttons, { cancelable: true });
}
