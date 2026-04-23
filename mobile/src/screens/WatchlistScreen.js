import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import apiClient from "../api/apiClient";
import AnimeCard from "../components/AnimeCard";

export default function WatchlistScreen() {
  const [watched, setWatched] = useState([]);
  const [planned, setPlanned] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("");
  const [activeTab, setActiveTab] = useState("planned");
  const [editingId, setEditingId] = useState(null);
  const [editRating, setEditRating] = useState("");
  const [editComment, setEditComment] = useState("");

  const loadLists = useCallback(async () => {
    setLoading(true);
    try {
      const [watchedRes, plannedRes] = await Promise.all([
        apiClient.get("/api/user/watched"),
        apiClient.get("/api/user/planned"),
      ]);
      setWatched(watchedRes.data || []);
      setPlanned(plannedRes.data || []);
    } catch (error) {
      setStatus(error?.response?.data?.message || "Could not load watchlist");
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadLists();
    }, [loadLists])
  );

  const activeData = activeTab === "planned" ? planned : watched;

  const activeLabel = activeTab === "planned" ? "Planned List" : "Watched List";

  const renderEmpty = () => (
    <Text>{activeTab === "planned" ? "Planned list is empty." : "Watched list is empty."}</Text>
  );

  const renderHeader = () => (
    <View style={styles.tabContainer}>
      <Pressable
        style={[styles.tabButton, activeTab === "planned" && styles.tabButtonActive]}
        onPress={() => setActiveTab("planned")}
      >
        <Text style={[styles.tabText, activeTab === "planned" && styles.tabTextActive]}>
          Planned ({planned.length})
        </Text>
      </Pressable>
      <Pressable
        style={[styles.tabButton, activeTab === "watched" && styles.tabButtonActive]}
        onPress={() => setActiveTab("watched")}
      >
        <Text style={[styles.tabText, activeTab === "watched" && styles.tabTextActive]}>
          Watched ({watched.length})
        </Text>
      </Pressable>
    </View>
  );

  const removeFromList = async (animeId) => {
    try {
      await apiClient.delete(`/api/user/anime/${animeId}`);
      setStatus("Removed from list");
      loadLists();
    } catch {
      setStatus("Could not remove anime");
    }
  };

  const openEdit = (item) => {
    setEditingId(item.id);
    setEditRating(item.rating ? String(item.rating) : "");
    setEditComment(item.comment || "");
    setStatus("");
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditRating("");
    setEditComment("");
  };

  const saveEdit = async (item) => {
    try {
      if (activeTab === "watched") {
        const numericRating = Number(editRating);
        if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 10) {
          setStatus("Rating must be an integer from 1 to 10");
          return;
        }

        await apiClient.post(`/api/user/anime/${item.animeId}`, {
          status: "watched",
          rating: numericRating,
          comment: editComment.trim(),
        });
      } else {
        await apiClient.post(`/api/user/anime/${item.animeId}`, {
          status: "planned",
          rating: null,
          comment: editComment.trim(),
        });
      }

      setStatus("Entry updated");
      cancelEdit();
      loadLists();
    } catch (error) {
      setStatus(error?.response?.data?.message || "Could not update entry");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>My Watchlist</Text>
      {renderHeader()}
      <Text style={styles.subheading}>{activeLabel}</Text>
      {status ? <Text style={styles.status}>{status}</Text> : null}
      {loading ? (
        <ActivityIndicator style={{ marginTop: 20 }} size="large" />
      ) : (
        <FlatList
          data={activeData}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingBottom: 24 }}
          ListEmptyComponent={renderEmpty}
          renderItem={({ item }) => (
            <View style={styles.item}>
              <AnimeCard anime={item.anime} />
              <View style={styles.detailsCard}>
                {activeTab === "watched" ? (
                  <>
                    <Text style={styles.detailLabel}>Your rating</Text>
                    <Text style={styles.detailValue}>{item.rating ?? "Not set"}</Text>
                  </>
                ) : null}
                <Text style={styles.detailLabel}>Your comment</Text>
                <Text style={styles.detailValue}>
                  {item.comment?.trim() ? item.comment : "No comment"}
                </Text>
              </View>

              {editingId === item.id ? (
                <View style={styles.editCard}>
                  {activeTab === "watched" ? (
                    <>
                      <Text style={styles.formLabel}>Edit rating (1-10)</Text>
                      <TextInput
                        style={styles.formInput}
                        keyboardType="number-pad"
                        value={editRating}
                        onChangeText={setEditRating}
                        maxLength={2}
                      />
                    </>
                  ) : null}
                  <Text style={styles.formLabel}>
                    {activeTab === "planned" ? "Edit planned comment" : "Edit comment"}
                  </Text>
                  <TextInput
                    style={[styles.formInput, styles.formTextarea]}
                    value={editComment}
                    onChangeText={setEditComment}
                    multiline
                  />
                  <View style={styles.editActions}>
                    <Pressable
                      style={[styles.actionButton, styles.saveButton]}
                      onPress={() => saveEdit(item)}
                    >
                      <Text style={styles.actionText}>Save</Text>
                    </Pressable>
                    <Pressable
                      style={[styles.actionButton, styles.cancelButton]}
                      onPress={cancelEdit}
                    >
                      <Text style={styles.actionText}>Cancel</Text>
                    </Pressable>
                  </View>
                </View>
              ) : (
                <Pressable style={styles.editButton} onPress={() => openEdit(item)}>
                  <Text style={styles.editText}>Edit</Text>
                </Pressable>
              )}

              <Pressable
                style={styles.removeButton}
                onPress={() => removeFromList(item.animeId)}
              >
                <Text style={styles.removeText}>Remove</Text>
              </Pressable>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fafafa", padding: 14 },
  heading: { fontSize: 24, fontWeight: "700", marginBottom: 12 },
  subheading: { fontSize: 18, fontWeight: "700", marginBottom: 8 },
  tabContainer: {
    flexDirection: "row",
    backgroundColor: "#eaf0ff",
    borderRadius: 10,
    padding: 4,
    marginBottom: 10,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 8,
    alignItems: "center",
    borderRadius: 8,
  },
  tabButtonActive: { backgroundColor: "#2d6cdf" },
  tabText: { fontWeight: "700", color: "#2d6cdf" },
  tabTextActive: { color: "#fff" },
  status: { marginBottom: 8, color: "#444" },
  item: { marginBottom: 8 },
  detailsCard: {
    backgroundColor: "#fff",
    borderColor: "#eee",
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    marginTop: -2,
    marginBottom: 8,
  },
  detailLabel: { fontSize: 12, color: "#666", marginBottom: 2 },
  detailValue: { fontSize: 14, fontWeight: "600", marginBottom: 8 },
  editButton: {
    backgroundColor: "#527ea8",
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: "center",
    marginBottom: 8,
  },
  editText: { color: "#fff", fontWeight: "700" },
  editCard: {
    backgroundColor: "#fff",
    borderColor: "#e7e7e7",
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    marginBottom: 8,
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
  editActions: { flexDirection: "row", gap: 8 },
  actionButton: {
    flex: 1,
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: "center",
  },
  saveButton: { backgroundColor: "#2d6cdf" },
  cancelButton: { backgroundColor: "#7a7a7a" },
  actionText: { color: "#fff", fontWeight: "700" },
  removeButton: {
    backgroundColor: "#c0392b",
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: "center",
    marginTop: -2,
    marginBottom: 10,
  },
  removeText: { color: "#fff", fontWeight: "700" },
});
