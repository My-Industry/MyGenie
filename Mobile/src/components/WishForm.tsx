import { useState } from "react";
import { Text, View } from "react-native";
import { api, ApiError } from "@/lib/api";
import { invalidate } from "@/lib/data";
import {
  CATEGORIES, CURRENCIES, PRIORITIES, PRIORITY_LABELS, VISIBILITIES, VISIBILITY_LABELS, type WishDTO,
} from "@/types";
import { ImageField } from "./ImageField";
import { Button, Chips, Field, Screen, Segmented, styles } from "./ui";

const VISIBILITY_HELP = {
  public: "Anyone can view",
  followers: "Only people who follow you",
  private: "Only you",
};

function initialValues(wish?: WishDTO) {
  return {
    type: wish?.type ?? "manual",
    title: wish?.title ?? "",
    description: wish?.description ?? "",
    image: wish?.image ?? "",
    productUrl: wish?.productUrl ?? "",
    estimatedPrice: wish?.estimatedPrice?.toString() ?? "",
    currency: wish?.currency ?? "INR",
    category: wish?.category ?? "Other",
    priority: wish?.priority ?? "want",
    visibility: wish?.visibility ?? "followers",
  };
}

export function WishForm({ wish, onSaved }: { wish?: WishDTO; onSaved: (saved: WishDTO) => void }) {
  const [values, setValues] = useState(() => initialValues(wish));
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const product = values.type === "product";

  type Values = typeof values;
  const set = <K extends keyof Values>(key: K) => (value: Values[K]) => setValues((v) => ({ ...v, [key]: value }));

  async function submit() {
    setBusy(true);
    setError(null);
    try {
      const { wish: saved } = await api<{ wish: WishDTO }>(
        wish ? `/api/wishes/${wish.id}` : "/api/wishes",
        wish ? "PATCH" : "POST",
        {
          ...values,
          // Some keyboards type a decimal comma.
          estimatedPrice: values.estimatedPrice.trim().replace(",", "."),
          productUrl: product ? values.productUrl : "",
        },
      );
      invalidate();
      if (!wish) setValues(initialValues());
      onSaved(saved);
    } catch (e) {
      setError(e as ApiError);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen>
      <Segmented
        value={values.type}
        onChange={set("type")}
        options={[{ key: "manual", label: "Manual wish" }, { key: "product", label: "Product link" }]}
      />
      {product && (
        <Field
          label="Product URL" value={values.productUrl} onChangeText={set("productUrl")} error={error?.fields.productUrl}
          placeholder="https://…" keyboardType="url" autoCapitalize="none" autoCorrect={false} maxLength={2048}
        />
      )}
      <Field
        label={product ? "Product name" : "Title"} value={values.title} onChangeText={set("title")}
        error={error?.fields.title} maxLength={120}
      />
      <Field
        label="Description" value={values.description} onChangeText={set("description")}
        error={error?.fields.description} multiline maxLength={2000}
      />
      <View>
        <ImageField label={product ? "Product image" : "Image"} value={values.image} onChange={set("image")} onBusy={setUploading} allowUrl />
        {error?.fields.image && <Text style={styles.error}>{error.fields.image}</Text>}
      </View>
      <Field
        label="Estimated price (optional)" value={values.estimatedPrice} onChangeText={set("estimatedPrice")}
        error={error?.fields.estimatedPrice} keyboardType="decimal-pad"
      />
      <Picker label="Currency"><Chips options={CURRENCIES} value={values.currency} onChange={set("currency")} /></Picker>
      <Picker label="Category"><Chips options={CATEGORIES} value={values.category} onChange={set("category")} /></Picker>
      <Picker label="Priority">
        <Chips options={PRIORITIES} value={values.priority} onChange={set("priority")} label={(p) => PRIORITY_LABELS[p]} />
      </Picker>
      <Picker label="Who can see this">
        <Chips options={VISIBILITIES} value={values.visibility} onChange={set("visibility")} label={(v) => VISIBILITY_LABELS[v]} />
        <Text style={{ marginTop: 6, color: "#64748b" }}>{VISIBILITY_HELP[values.visibility]}</Text>
      </Picker>
      {error && <Text style={styles.error}>{error.message}</Text>}
      <Button
        title={busy ? "Saving…" : wish ? "Save changes" : "Publish wish"}
        disabled={busy || uploading}
        onPress={submit}
      />
    </Screen>
  );
}

function Picker({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View>
      <Text style={[styles.label, { marginBottom: 8 }]}>{label}</Text>
      {children}
    </View>
  );
}
