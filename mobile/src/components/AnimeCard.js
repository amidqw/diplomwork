import React from "react";
import { Image, StyleSheet, Text, View } from "react-native";

export default function AnimeCard({ anime }) {
  return (
    <View style={styles.card}>
      {anime.imageUrl ? (
        <Image source={{ uri: anime.imageUrl }} style={styles.image} resizeMode="cover" />
      ) : null}
      <View style={styles.content}>
        <Text style={styles.title}>{anime.title}</Text>
        <Text style={styles.meta}>Year: {anime.releaseYear || "-"}</Text>
        <Text style={styles.meta}>Episodes: {anime.episodes || "-"}</Text>
        <Text style={styles.meta}>
          Rating: {anime.rating ? Number(anime.rating).toFixed(1) : "No ratings"}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    marginBottom: 12,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#eee",
  },
  image: {
    width: "100%",
    height: 180,
    backgroundColor: "#f1f1f1",
  },
  content: {
    padding: 12,
    gap: 4,
  },
  title: {
    fontSize: 17,
    fontWeight: "700",
  },
  meta: {
    color: "#444",
  },
});
