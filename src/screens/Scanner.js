import React, { useRef } from "react";
import { CameraView, useCameraPermissions } from "expo-camera";
import { Text, Linking } from "react-native";
import { useStore } from "../context/Store";
import { Btn, Page, s } from "../components/ui";
export default function Scanner({ route, navigation }) {
  const { db } = useStore();
  const [permission, request] = useCameraPermissions();
  const used = useRef(false);
  function read({ data }) {
    if (used.current || !data) return;
    used.current = true;
    if (route.params?.editing)
      return navigation.popTo(
        "Produit",
        { scan: { code: data } },
        { merge: true },
      );
    const p = db.products.find((p) => p.barcode === data);
    if (p) navigation.replace("Stock", { id: p.id });
    else navigation.replace("Produit", { barcode: data });
  }
  return (
    <Page>
      {permission?.granted ? (
        <>
          <CameraView
            style={{ height: 340, borderRadius: 18 }}
            facing="back"
            onBarcodeScanned={read}
            barcodeScannerSettings={{
              barcodeTypes: [
                "ean13",
                "ean8",
                "upc_a",
                "upc_e",
                "code128",
                "code39",
                "itf14",
              ],
            }}
          />
          <Text style={s.label}>Centrez le code-barres dans le cadre.</Text>
        </>
      ) : (
        <>
          <Text>
            Autorisez la caméra pour scanner. La saisie manuelle reste
            disponible dans la fiche produit.
          </Text>
          <Btn
            title={
              permission?.canAskAgain
                ? "Autoriser la caméra"
                : "Ouvrir les réglages"
            }
            onPress={() =>
              permission?.canAskAgain ? request() : Linking.openSettings()
            }
          />
        </>
      )}
    </Page>
  );
}
