import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system';
import { useState } from 'react';
import { Button, Image } from 'react-native';

export default function ImageSelector({ onSelect }: { onSelect: (uri: string) => void }) {
  const [imageUri, setImageUri] = useState<string | null>(null);

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: 'images',
      quality: 1,
    });

    if (!result.canceled) {
      const pickedUri = result.assets[0].uri;
      const filename = pickedUri.split('/').pop();
      if (!filename) return;

      const fs: any = FileSystem; // fix TypeScript typing issue
      const dest = fs.documentDirectory + filename;

      try {
        // await fs.copyAsync({ from: pickedUri, to: dest });
        // setImageUri(pickedUri);
        // onSelect(pickedUri);

        setImageUri(dest);
        onSelect(dest);
      } catch (error) {
        console.log("Error saving image:", error);
      }
    }
  };

  return (
    <>
      <Button title="Pick Image" onPress={pickImage} />
      {imageUri && <Image source={{ uri: imageUri }} style={{ width: 100, height: 100 }} />}
    </>
  );
}
