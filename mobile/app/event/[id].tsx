import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useAuth, API_URL } from "@/context/AuthContext";

interface Event {
  id: number;
  title: string;
  description: string;
  date: string;
  location: string;
}

export default function EventDetailScreen() {
  const { id } = useLocalSearchParams();
  const { token } = useAuth();
  const router = useRouter();
  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [registering, setRegistering] = useState(false);

  useEffect(() => {
    fetch(`${API_URL}/api/events/${id}`)
      .then((r) => r.json())
      .then((data) => setEvent(data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [id]);

  const handleRegister = async () => {
    if (!token) {
      Alert.alert("Connexion requise", "Vous devez être connecté pour vous inscrire à un événement.", [
        { text: "Annuler", style: "cancel" },
        { text: "Se connecter", onPress: () => router.push("/profile") },
      ]);
      return;
    }

    setRegistering(true);
    try {
      const res = await fetch(`${API_URL}/api/events/${id}/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json();
      if (res.ok) {
        Alert.alert("Succès", "Vous êtes inscrit à cet événement !");
      } else {
        Alert.alert("Erreur", data.error || "Une erreur est survenue");
      }
    } catch (err) {
      Alert.alert("Erreur", "Impossible de contacter le serveur");
    } finally {
      setRegistering(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#6366f1" />
      </View>
    );
  }

  if (!event || (event as any).error) {
    return (
      <View style={[styles.container, styles.center]}>
        <Text style={styles.errorText}>Événement introuvable</Text>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={{ color: "#6366f1", marginTop: 20 }}>Retour</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const date = new Date(event.date);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backBtnText}>← Retour</Text>
        </TouchableOpacity>

        <View style={styles.heroSection}>
          <View style={styles.iconContainer}>
            <Text style={styles.heroIcon}>🗓️</Text>
          </View>
          <Text style={styles.title}>{event.title}</Text>
          <View style={styles.metaRow}>
            <View style={styles.metaItem}>
              <Text style={styles.metaLabel}>DATE</Text>
              <Text style={styles.metaValue}>
                {date.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}
              </Text>
            </View>
            <View style={styles.metaItem}>
              <Text style={styles.metaLabel}>HEURE</Text>
              <Text style={styles.metaValue}>
                {date.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.content}>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Description</Text>
            <Text style={styles.description}>
              {event.description || "Aucune description fournie pour cet événement."}
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Lieu</Text>
            <Text style={styles.location}>📍 {event.location || "Lieu non spécifié"}</Text>
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.registerBtn}
          onPress={handleRegister}
          disabled={registering}
        >
          {registering ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.registerBtnText}>S'inscrire à l'événement</Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0f0f1a",
  },
  center: {
    alignItems: "center",
    justifyContent: "center",
  },
  backBtn: {
    padding: 16,
    marginLeft: 8,
  },
  backBtnText: {
    color: "#6366f1",
    fontSize: 16,
    fontWeight: "600",
  },
  heroSection: {
    padding: 24,
    alignItems: "center",
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 24,
    backgroundColor: "#1a1a2e",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "rgba(99,102,241,0.2)",
  },
  heroIcon: {
    fontSize: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: "#fff",
    textAlign: "center",
    marginBottom: 24,
  },
  metaRow: {
    flexDirection: "row",
    backgroundColor: "#1a1a2e",
    borderRadius: 20,
    padding: 20,
    width: "100%",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: "rgba(99,102,241,0.1)",
  },
  metaItem: {
    flex: 1,
  },
  metaLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: "#64748b",
    marginBottom: 4,
    letterSpacing: 1,
  },
  metaValue: {
    fontSize: 15,
    fontWeight: "600",
    color: "#fff",
  },
  content: {
    padding: 24,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#fff",
    marginBottom: 12,
  },
  description: {
    fontSize: 16,
    color: "#94a3b8",
    lineHeight: 24,
  },
  location: {
    fontSize: 16,
    color: "#a5b4fc",
    fontWeight: "600",
  },
  footer: {
    padding: 24,
    backgroundColor: "#11111e",
    borderTopWidth: 1,
    borderTopColor: "rgba(99,102,241,0.1)",
  },
  registerBtn: {
    backgroundColor: "#6366f1",
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: "center",
    shadowColor: "#6366f1",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 4,
  },
  registerBtnText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "700",
  },
  errorText: {
    color: "#f87171",
    fontSize: 16,
  },
});
