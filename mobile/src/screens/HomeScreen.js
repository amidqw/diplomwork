import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import apiClient from "../api/apiClient";
import AnimeCard from "../components/AnimeCard";
import { useAuth } from "../context/AuthContext";

export default function HomeScreen() {
  const { user } = useAuth();
  const [animes, setAnimes] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("");
  const [activeForm, setActiveForm] = useState({ animeId: null, type: null });
  const [watchedRating, setWatchedRating] = useState("");
  const [watchedComment, setWatchedComment] = useState("");
  const [plannedComment, setPlannedComment] = useState("");

  const loadAnimes = useCallback(async () => {
    setLoading(true);
    try {
      const response = await apiClient.get("/api/anime", {
        params: { search, page: 1, limit: 15 },
      });
      setAnimes(response.data.anime || []);
    } catch {
      setStatus("Could not load anime list");
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    loadAnimes();
  }, [loadAnimes]);

  const openForm = (animeId, type) => {
    setStatus("");
    setActiveForm({ animeId, type });
    setWatchedRating("");
    setWatchedComment("");
    setPlannedComment("");
  };

  const closeForm = () => {
    setActiveForm({ animeId: null, type: null });
  };

  const submitWatched = async (animeId) => {
    if (!user) {
      setStatus("Please login to save anime");
      return;
    }

    const rating = Number(watchedRating);
    if (!Number.isInteger(rating) || rating < 1 || rating > 10) {
      setStatus("Rating must be an integer from 1 to 10");
      return;
    }

    try {
      await apiClient.post(`/api/user/anime/${animeId}`, {
        status: "watched",
        rating,
        comment: watchedComment.trim(),
      });
      setStatus("Added to watched");
      closeForm();
    } catch (error) {
      setStatus(error?.response?.data?.message || "Could not save anime");
    }
  };

  const submitPlanned = async (animeId) => {
    if (!user) {
      setStatus("Please login to save anime");
      return;
    }

    try {
      await apiClient.post(`/api/user/anime/${animeId}`, {
        status: "planned",
        rating: null,
        comment: plannedComment.trim(),
      });
      setStatus("Added to planned");
      closeForm();
    } catch (error) {
      setStatus(error?.response?.data?.message || "Could not save anime");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Anime Catalog</Text>
      <View style={styles.searchRow}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search anime..."
          value={search}
          onChangeText={setSearch}
          onSubmitEditing={loadAnimes}
        />
        <Pressable style={styles.searchButton} onPress={loadAnimes}>
          <Text style={styles.searchButtonText}>Find</Text>
        </Pressable>
      </View>
      {status ? <Text style={styles.status}>{status}</Text> : null}
      {loading ? (
        <ActivityIndicator style={{ marginTop: 20 }} size="large" />
      ) : (
        <FlatList
          data={animes}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={{ paddingBottom: 24 }}
          renderItem={({ item }) => (
            <View>
              <AnimeCard anime={item} />
              {user ? (
                <>
                  <View style={styles.actions}>
                    <Pressable
                      style={[styles.actionButton, styles.primary]}
                      onPress={() => openForm(item.id, "watched")}
                    >
                      <Text style={styles.actionText}>Add Watched</Text>
                    </Pressable>
                    <Pressable
                      style={[styles.actionButton, styles.secondary]}
                      onPress={() => openForm(item.id, "planned")}
                    >
                      <Text style={styles.actionText}>Add Planned</Text>
                    </Pressable>
                  </View>

                  {activeForm.animeId === item.id && activeForm.type === "watched" ? (
                    <View style={styles.formCard}>
                      <Text style={styles.formLabel}>Your rating (1-10)</Text>
                      <TextInput
                        style={styles.formInput}
                        placeholder="e.g. 8"
                        keyboardType="number-pad"
                        value={watchedRating}
                        onChangeText={setWatchedRating}
                        maxLength={2}
                      />
                      <Text style={styles.formLabel}>Your comment</Text>
                      <TextInput
                        style={[styles.formInput, styles.formTextarea]}
                        placeholder="Write your thoughts..."
                        value={watchedComment}
                        onChangeText={setWatchedComment}
                        multiline
                      />
                      <View style={styles.formActions}>
                        <Pressable
                          style={[styles.actionButton, styles.primary]}
                          onPress={() => submitWatched(item.id)}
                        >
                          <Text style={styles.actionText}>Save Watched</Text>
                        </Pressable>
                        <Pressable
                          style={[styles.actionButton, styles.cancel]}
                          onPress={closeForm}
                        >
                          <Text style={styles.actionText}>Cancel</Text>
                        </Pressable>
                      </View>
                    </View>
                  ) : null}

                  {activeForm.animeId === item.id && activeForm.type === "planned" ? (
                    <View style={styles.formCard}>
                      <Text style={styles.formLabel}>Comment for planned list</Text>
                      <TextInput
                        style={[styles.formInput, styles.formTextarea]}
                        placeholder="Why do you want to watch it?"
                        value={plannedComment}
                        onChangeText={setPlannedComment}
                        multiline
                      />
                      <View style={styles.formActions}>
                        <Pressable
                          style={[styles.actionButton, styles.secondary]}
                          onPress={() => submitPlanned(item.id)}
                        >
                          <Text style={styles.actionText}>Save Planned</Text>
                        </Pressable>
                        <Pressable
                          style={[styles.actionButton, styles.cancel]}
                          onPress={closeForm}
                        >
                          <Text style={styles.actionText}>Cancel</Text>
                        </Pressable>
                      </View>
                    </View>
                  ) : null}
                </>
              ) : null}
            </View>
          )}
          ListEmptyComponent={<Text>No anime found.</Text>}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fafafa", padding: 14 },
  heading: { fontSize: 24, fontWeight: "700", marginBottom: 12 },
  searchRow: { flexDirection: "row", gap: 8, marginBottom: 10 },
  searchInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#ddd",
    backgroundColor: "#fff",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  searchButton: {
    backgroundColor: "#2d6cdf",
    borderRadius: 8,
    justifyContent: "center",
    paddingHorizontal: 14,
  },
  searchButtonText: { color: "#fff", fontWeight: "700" },
  status: { marginBottom: 8, color: "#444" },
  actions: { flexDirection: "row", gap: 8, marginTop: -4, marginBottom: 14 },
  formCard: {
    backgroundColor: "#fff",
    borderColor: "#e7e7e7",
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    marginTop: -8,
    marginBottom: 14,
  },
  formLabel: { fontWeight: "600", marginBottom: 6 },
  formInput: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    backgroundColor: "#fff",
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginBottom: 10,
  },
  formTextarea: { minHeight: 72, textAlignVertical: "top" },
  formActions: { flexDirection: "row", gap: 8 },
  actionButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: "center",
  },
  primary: { backgroundColor: "#2d6cdf" },
  secondary: { backgroundColor: "#527ea8" },
  cancel: { backgroundColor: "#7a7a7a" },
  actionText: { color: "#fff", fontWeight: "700" },
});
