import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  Animated,
  Dimensions,
} from 'react-native';
import firestore from '@react-native-firebase/firestore';
import Icon from 'react-native-vector-icons/Ionicons';
import LinearGradient from 'react-native-linear-gradient';

const { width } = Dimensions.get('window');
const CARD_MARGIN = 8; 
const CARD_WIDTH = (width / 2) - (CARD_MARGIN * 2);
const CARD_HEIGHT = 220;

const SearchItemScreen = ({ navigation }) => {
  const [items, setItems] = useState([]);
  const [searchText, setSearchText] = useState('');
  const [filteredItems, setFilteredItems] = useState([]);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(-20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 800, useNativeDriver: true }),
    ]).start();
  }, []);

  useEffect(() => {
    const unsubscribeLost = firestore()
      .collection('lost_items')
      .orderBy('timestamp', 'desc')
      .onSnapshot(snapshot => {
        const lostData = snapshot.docs.map(doc => ({ id: doc.id, type: 'lost', ...doc.data() }));
        firestore()
          .collection('found_items')
          .orderBy('timestamp', 'desc')
          .onSnapshot(foundSnapshot => {
            const foundData = foundSnapshot.docs.map(doc => ({ id: doc.id, type: 'found', ...doc.data() }));
            const combined = [...lostData, ...foundData];
            combined.sort((a, b) => {
              const aTime = a.timestamp?.toDate ? a.timestamp.toDate().getTime() : 0;
              const bTime = b.timestamp?.toDate ? b.timestamp.toDate().getTime() : 0;
              return bTime - aTime;
            });
            setItems(combined);
            setFilteredItems(combined);
          });
      });
    return () => unsubscribeLost();
  }, []);

  useEffect(() => {
    if (searchText.trim() === '') setFilteredItems(items);
    else {
      const lower = searchText.toLowerCase();
      setFilteredItems(
        items.filter(
          item =>
            item.title?.toLowerCase().includes(lower) ||
            item.description?.toLowerCase().includes(lower) ||
            item.location?.toLowerCase().includes(lower)
        )
      );
    }
  }, [searchText, items]);

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.85}
      onPress={() => navigation.navigate('ItemDetails', { item })}
    >
      {item.image ? (
        <Image source={{ uri: item.image }} style={styles.cardImage} />
      ) : (
        <View style={[styles.cardImage, { justifyContent: 'center', alignItems: 'center', backgroundColor: '#d6ecff' }]}>
          <Text style={{ color: '#5a5a5a' }}>No Image</Text>
        </View>
      )}
      <View style={styles.cardInfo}>
        <Text style={styles.cardTitle} numberOfLines={1}>{item.title}</Text>
        <Text style={styles.cardText} numberOfLines={1}>{item.location}</Text>
        <Text style={styles.cardText} numberOfLines={2}>{item.description}</Text>
        <Text style={{ color: item.type === 'lost' ? '#ff6b6b' : '#2ecc71', fontWeight: 'bold', marginTop: 6 }}>
          {item.type === 'lost' ? 'Lost Item' : 'Found Item'}
        </Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <LinearGradient colors={['#e0f7fa', '#b2ebf2', '#80deea']} style={styles.container}>
      {/* Top Bar */}
      <LinearGradient colors={['#4facfe', '#00f2fe']} style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-back-outline" size={26} color="#fff" style={styles.shadowIcon} />
        </TouchableOpacity>
        <Animated.Text style={[styles.title, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
          Search Items
        </Animated.Text>
        <View style={{ width: 26 }} />
      </LinearGradient>

      {/* Search Bar */}
      <View style={styles.searchBar}>
        <Icon name="search-outline" size={20} color="#003366" style={{ marginRight: 6 }} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search lost or found items..."
          placeholderTextColor="#888"
          value={searchText}
          onChangeText={setSearchText}
        />
        {searchText !== '' && (
          <TouchableOpacity onPress={() => setSearchText('')}>
            <Icon name="close-circle" size={20} color="#888" />
          </TouchableOpacity>
        )}
      </View>

      {/* Results */}
      {filteredItems.length === 0 ? (
        <Text style={styles.emptyText}>No matching items found.</Text>
      ) : (
        <FlatList
          data={filteredItems}
          keyExtractor={item => item.id}
          renderItem={renderItem}
          numColumns={2}
          columnWrapperStyle={{ justifyContent: 'space-between', marginBottom: CARD_MARGIN }}
          contentContainerStyle={{ paddingHorizontal: CARD_MARGIN, paddingBottom: 20 }}
          showsVerticalScrollIndicator={false}
        />
      )}
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  topBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 15, paddingTop: 50, paddingBottom: 15 },
  title: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
    flex: 1,
    textAlign: 'center',
    marginLeft: -20,
    textShadowColor: 'rgba(0,0,0,0.6)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 4,
  },
  shadowIcon: { textShadowColor: 'rgba(0,0,0,0.6)', textShadowOffset: { width: 1, height: 1 }, textShadowRadius: 4 },
  searchBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 25, paddingHorizontal: 12, paddingVertical: 6, margin: 12, elevation: 3 },
  searchInput: { flex: 1, paddingVertical: 6, fontSize: 14, color: '#000' },
  card: {
    backgroundColor: '#fff',
    borderRadius: 10,
    width: CARD_WIDTH,
    height: CARD_HEIGHT + 80,
    overflow: 'hidden',
    elevation: 4,
    marginBottom: CARD_MARGIN,
    padding: 8, // inner padding for image space
  },
  cardImage: {
    width: '100%',
    height: 180,
    borderRadius: 8, // slightly smaller than card radius
  },
  cardInfo: { padding: 8, flex: 1, justifyContent: 'space-between' },
  cardTitle: { fontSize: 16, fontWeight: 'bold', color: '#0277bd', marginBottom: 2 },
  cardText: { fontSize: 13, color: '#555' },
  emptyText: { color: '#01579b', textAlign: 'center', marginTop: 40, fontSize: 16 },
});

export default SearchItemScreen;