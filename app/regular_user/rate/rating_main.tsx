/**
 * RatingMain - 5-star rating screen for PureDrop.
 * Allows users to rate their experience (1-5 stars) and submit feedback.
 * Shows a success state after submission with a "Done" action to navigate back.
 * Also shows all user ratings so everyone can see community feedback.
 * Every time the screen is opened, the user sees the form to rate again.
 */
import { useEffect, useState } from "react";
import { useRouter } from "expo-router";
import {
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { auth, db } from "../../../firebaseConfig";
import {
  addDoc,
  doc,
  getDoc,
  serverTimestamp,
  collection,
  getDocs,
  query,
  orderBy,
} from "firebase/firestore";
import Toast from "react-native-toast-message";
import { styles } from "./ratingstyles";

type RatingEntry = {
  id: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: any;
  updatedAt: any;
};

export default function RatingMain() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [rating, setRating] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [comment, setComment] = useState("");
  const [allRatings, setAllRatings] = useState<RatingEntry[]>([]);
  const [loadingRatings, setLoadingRatings] = useState(false);

  const handleSelect = (value: number) => {
    setRating(value);
  };

  const handleSubmit = async () => {
    if (rating === 0) return;

    const uid = auth.currentUser?.uid;
    if (!uid) {
      Toast.show({
        type: "error",
        text1: "Not signed in",
        text2: "Please log in to submit a rating.",
      });
      return;
    }

    try {
      await addDoc(collection(db, "ratings"), {
        userId: uid,
        rating,
        comment: comment || "",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      Toast.show({
        type: "success",
        text1: "Rating submitted!",
        text2: "You gave us " + rating + " star" + (rating !== 1 ? "s" : "") + ".",
      });
      setSubmitted(true);
      await fetchAllRatings();
    } catch {
      Toast.show({
        type: "error",
        text1: "Failed to submit",
        text2: "Could not save your rating. Please try again.",
      });
    }
  };

  const handleGoBack = () => {
    setSubmitted(false);
    setRating(0);
    setComment("");
    router.back();
  };

  const fetchAllRatings = async () => {
    setLoadingRatings(true);
    try {
      const ratingsRef = collection(db, "ratings");
      const ratingsQuery = query(ratingsRef, orderBy("updatedAt", "desc"));
      const snapshot = await getDocs(ratingsQuery);

      const entries: RatingEntry[] = [];
      for (const docSnap of snapshot.docs) {
        const data = docSnap.data();
        const uid = data.userId;
        let userName = "Unknown User";
        try {
          const userSnap = await getDoc(doc(db, "regular_user", uid));
          if (userSnap.exists()) {
            userName = (userSnap.data() as { fullName?: string }).fullName || "Unknown User";
          }
        } catch {
          // If we can't load the profile, keep "Unknown User"
        }
        entries.push({
          id: docSnap.id,
          userId: uid,
          userName,
          rating: data.rating,
          comment: data.comment || "",
          createdAt: data.createdAt,
          updatedAt: data.updatedAt,
        });
      }
      setAllRatings(entries);
    } catch {
      // Silent fail – the ratings list just stays empty
    } finally {
      setLoadingRatings(false);
    }
  };

  useEffect(() => {
    fetchAllRatings();
  }, []);

  const starLabels: Record<number, string> = {
    1: "We're sorry to hear that.",
    2: "Thanks for letting us know.",
    3: "Thanks for the average feedback.",
    4: "Glad you had a good experience!",
    5: "Thank you for the amazing rating!",
  };

  const renderStars = (value: number) => {
    return (
      <View style={styles.inlineStars}>
        {[1, 2, 3, 4, 5].map((s) => (
          <Ionicons
            key={s}
            name={s <= value ? "star" : "star-outline"}
            size={16}
            color={s <= value ? "#F59E0B" : "#CBD5E1"}
          />
        ))}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[styles.backButton, { top: insets.top + 12 }]}
        onPress={handleGoBack}
        activeOpacity={0.85}
        hitSlop={{ top: 12, right: 12, bottom: 12, left: 12 }}
      >
        <Ionicons name="arrow-back" size={24} color="#ffffff" />
      </TouchableOpacity>

      {!submitted && (
        <View style={[styles.header, { paddingTop: Math.max(20, insets.top + 10) }]}>
          <Text style={styles.title}>Rate your experience</Text>
          <Text style={styles.subtitle}>
            How was our service? Your feedback helps us improve.
          </Text>
        </View>
      )}

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive"
        >
          {submitted ? (
            <>
              <View style={styles.successCard}>
                <Ionicons name="checkmark-circle" size={64} color="#10B981" />
                <Text style={styles.successTitle}>Thank you!</Text>
                <Text style={styles.successMessage}>
                  You rated us {rating} star{rating !== 1 ? "s" : ""}.
                </Text>
                {comment && (
                  <Text style={styles.successComment}>
                    "{comment}"
                  </Text>
                )}
                <TouchableOpacity
                  style={styles.doneButton}
                  onPress={handleGoBack}
                  activeOpacity={0.85}
                >
                  <Text style={styles.doneText}>Done</Text>
                </TouchableOpacity>
              </View>
            </>
          ) : (
            <>
              <View style={styles.ratingCard}>
                <Text style={styles.ratingLabel}>Your Rating</Text>

                <View style={styles.starsRow}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <TouchableOpacity
                      key={star}
                      style={[styles.star, rating >= star && styles.starFilled]}
                      onPress={() => handleSelect(star)}
                      activeOpacity={0.8}
                    >
                      <Ionicons
                        name={rating >= star ? "star" : "star-outline"}
                        size={42}
                        color={rating >= star ? "#F59E0B" : "#CBD5E1"}
                      />
                    </TouchableOpacity>
                  ))}
                </View>

                <View style={styles.ratingTextContainer}>
                  <Text style={styles.ratingValue}>
                    {rating === 0 ? "Not rated yet" : rating + " star" + (rating !== 1 ? "s" : "")}
                  </Text>
                  <Text style={styles.ratingHint}>
                    {rating === 0 ? "Tap a star to rate" : starLabels[rating]}
                  </Text>

                  <View style={[styles.commentContainer, { width: "100%" }]}>
                    <Text style={styles.commentLabel}>Write a review (optional)</Text>
                    <TextInput
                      style={[styles.commentInput, { alignSelf: "stretch" }]}
                      value={comment}
                      onChangeText={setComment}
                      placeholder="Share more about your experience..."
                      multiline
                      scrollEnabled={false}
                      blurOnSubmit={false}
                      autoCapitalize="sentences"
                    />
                  </View>
                </View>
              </View>

              <TouchableOpacity
                style={[styles.submitButton, rating === 0 && styles.submitButtonDisabled]}
                onPress={handleSubmit}
                activeOpacity={0.85}
              >
                <Text style={styles.submitText}>Submit Rating</Text>
              </TouchableOpacity>
            </>
          )}

          <View style={styles.communitySection}>
            <View style={styles.communityHeader}>
              <Text style={styles.communityTitle}>Community Ratings</Text>
              {loadingRatings ? (
                <Text style={styles.communityLoading}>Loading…</Text>
              ) : (
                <Text style={styles.communityCount}>
                  {allRatings.length} rating{allRatings.length !== 1 ? "s" : ""}
                </Text>
              )}
            </View>

            {loadingRatings ? (
              <View style={styles.loadingContainer}>
                <Text style={styles.loadingText}>Loading community ratings…</Text>
              </View>
            ) : allRatings.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Ionicons name="star-outline" size={48} color="#CBD5E1" />
                <Text style={styles.emptyTitle}>No ratings yet</Text>
                <Text style={styles.emptySubtitle}>Be the first to rate us!</Text>
              </View>
            ) : (
              allRatings.map((item) => (
                <View key={item.id} style={styles.ratingItem}>
                  <View style={styles.ratingItemLeft}>
                    <Text style={styles.ratingItemName}>{item.userName}</Text>
                    <Text style={styles.ratingItemMeta}>
                      {item.rating} star{item.rating !== 1 ? "s" : ""}
                    </Text>
                  </View>
                  <View style={styles.ratingItemRight}>
                    {renderStars(item.rating)}
                  </View>
                </View>
              ))
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}