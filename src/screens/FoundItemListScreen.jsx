// src/screens/FoundItemListScreen.js
import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Modal,
  Pressable,
  Animated,
} from 'react-native';
import firestore from '@react-native-firebase/firestore';
import storage from '@react-native-firebase/storage';
import Icon from 'react-native-vector-icons/Ionicons';
import LinearGradient from 'react-native-linear-gradient';

const FoundItemListScreen = ({ navigation }) => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [menuVisibleFor, setMenuVisibleFor] = useState(null);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(-20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 800, useNativeDriver: true }),
    ]).start();
  }, []);

  useEffect(() => {
    const unsubscribe = firestore()
      .collection('found_items')
      .orderBy('timestamp', 'desc')
      .onSnapshot(snapshot => {
        const list = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setItems(list);
        setLoading(false);
      });

    return () => unsubscribe();
  }, []);

  const handleDelete = (item) => {
    Alert.alert('Confirm Delete', 'Are you sure you want to delete this item?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            if (item.image) {
              const imageRef = storage().refFromURL(item.image);
              await imageRef.delete();
            }
            await firestore().collection('found_items').doc(item.id).delete(); // ✅ Correct collection
            Alert.alert('Deleted', 'Item removed successfully.');
          } catch (error) {
            console.error(error);
            Alert.alert('Error', 'Failed to delete item.');
          }
          setMenuVisibleFor(null);
        },
      },
    ]);
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.8}
      onPress={() => navigation.navigate('ItemDetails', { item, type: 'found' })}
    >
      {item.image ? (
        <Image source={{ uri: item.image }} style={styles.cardImage} />
      ) : (
        <View style={[styles.cardImage, { justifyContent: 'center', alignItems: 'center', backgroundColor: '#d6ecff' }]}>
          <Text style={{ color: '#5a5a5a' }}>No Image</Text>
        </View>
      )}
      <View style={styles.cardInfo}>
        <Text style={styles.cardTitle}>{item.title}</Text>
        <Text style={styles.cardText}>{item.location}</Text>
        <Text style={styles.cardText}>{item.description?.slice(0, 50)}...</Text>
        <Text style={{ color: '#29993fff', fontWeight: 'bold' }}>Found Item</Text>
      </View>

      {/* Menu Button */}
      <TouchableOpacity
        style={styles.menuBtn}
        onPress={(e) => {
          e.stopPropagation();
          setMenuVisibleFor(item.id === menuVisibleFor ? null : item.id);
        }}
      >
        <Icon name="ellipsis-vertical" size={22} color="#003366" />
      </TouchableOpacity>

      {/* Menu Modal */}
      <Modal
        transparent={true}
        animationType="fade"
        visible={menuVisibleFor === item.id}
        onRequestClose={() => setMenuVisibleFor(null)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setMenuVisibleFor(null)}>
          <View style={styles.menuModal}>
            <TouchableOpacity
              style={styles.menuOption}
              onPress={() => {
                setMenuVisibleFor(null);
                navigation.navigate('FoundItemPost', { item, isEdit: true }); // ✅ Edit found item
              }}
            >
              <Icon name="create-outline" size={18} color="#007bff" />
              <Text style={[styles.menuOptionText, { color: '#007bff' }]}>Edit</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.menuOption}
              onPress={() => handleDelete(item)}
            >
              <Icon name="trash-outline" size={18} color="#ff6b6b" />
              <Text style={[styles.menuOptionText, { color: '#ff6b6b' }]}>Delete</Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Modal>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ color: '#01080e' }}>Loading...</Text>
      </View>
    );
  }

  return (
    <LinearGradient colors={['#e0f7fa', '#b2ebf2', '#80deea']} style={styles.container}>
      {/* Top Bar */}
      <LinearGradient colors={['#4facfe', '#00f1feae']} style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.navigate('Home')}>
          <Icon name="arrow-back" size={28} color="#0e0a41ff" />
        </TouchableOpacity>
        <Animated.Text style={[styles.title, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
          Found Items
        </Animated.Text>
        <TouchableOpacity onPress={() => navigation.navigate('Settings')}>
          <Icon name="settings-outline" size={28} color="#1c0c36f8" />
        </TouchableOpacity>
      </LinearGradient>

      {/* List */}
      <View style={styles.body}>
        {items.length === 0 ? (
          <Text style={styles.emptyText}>No found items posted yet.</Text>
        ) : (
          <FlatList
            data={items}
            keyExtractor={(item) => item.id}
            renderItem={renderItem}
            contentContainerStyle={{ paddingVertical: 8, paddingHorizontal: 10 }}
          />
        )}
      </View>

      {/* Floating Add Button */}
      <TouchableOpacity
        style={styles.centerButton}
        onPress={() => navigation.navigate('FoundItemPost')}
      >
        <Icon name="add" size={30} color="#fefdfeff" />
      </TouchableOpacity>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingTop: 50,
    paddingBottom: 15,
  },
  title: {
    color: '#201a4dff',
    fontSize: 21,
    fontWeight: 'bold',
    flex: 1,
    textAlign: 'center',
    marginLeft: -20,
  },
  body: { flex: 1, padding: 10 },
  emptyText: { color: '#031420ff', textAlign: 'center', marginTop: 30, fontSize: 16 },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 8,
    marginBottom: 12,
    overflow: 'hidden',
    elevation: 4,
    position: 'relative',
    borderWidth: 2,
    borderColor: '#cdd9dfa8',
  },
  cardImage: {
    width: '92%',
    height: 170,
    marginLeft: '4%',
    marginRight: '4%',
    marginTop: 4,
    borderRadius: 6,
  },
  cardInfo: { padding: 10 },
  cardTitle: { fontSize: 16, fontWeight: 'bold', color: '#0277bd' },
  cardText: { color: '#555', fontSize: 12 },
  menuBtn: { position: 'absolute', right: 12, top: 8 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(14, 13, 13, 0.3)', justifyContent: 'center', alignItems: 'center' },
  menuModal: { width: 140, backgroundColor: '#fff', borderRadius: 8, elevation: 10, paddingVertical: 8 },
  menuOption: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, paddingHorizontal: 15 },
  menuOptionText: { fontSize: 16, marginLeft: 10 },
  centerButton: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    backgroundColor: '#03a9f4',
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
  },
});

export default FoundItemListScreen;