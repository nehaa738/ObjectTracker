import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Animated,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import firestore from '@react-native-firebase/firestore';
import LinearGradient from 'react-native-linear-gradient';

const { width } = Dimensions.get('window');
const CARD_MARGIN = 3;
const CARD_WIDTH = (width / 2) - (CARD_MARGIN *3);

const AllItemsListScreen = ({ navigation }) => {
  const [items, setItems] = useState([]);

  // Animation for title
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(-20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  useEffect(() => {
    const fetchItems = async () => {
      try {
        const lostSnapshot = await firestore()
          .collection('lost_items')
          .orderBy('timestamp', 'desc')
          .get();

        const lostData = lostSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
          type: 'lost',
        }));

        const foundSnapshot = await firestore()
          .collection('found_items')
          .orderBy('timestamp', 'desc')
          .get();

        const foundData = foundSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
          type: 'found',
        }));

        const combined = [...lostData, ...foundData];
        combined.sort((a, b) => {
          const aTime = a.timestamp?.toDate ? a.timestamp.toDate().getTime() : 0;
          const bTime = b.timestamp?.toDate ? b.timestamp.toDate().getTime() : 0;
          return bTime - aTime;
        });

        setItems(combined);
      } catch (error) {
        console.error('Error fetching all items: ', error);
      }
    };

    fetchItems();
  }, []);

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => navigation.navigate('ItemDetails', { item })}
      activeOpacity={0.85}
    >
      {item.image ? (
        <Image source={{ uri: item.image }} style={styles.cardImage} />
      ) : (
        <View style={[styles.cardImage, { justifyContent: 'center', alignItems: 'center', backgroundColor: '#d6ecff' }]}>
          <Text style={{ color: '#5a5a5a' }}>No Image</Text>
        </View>
      )}

      <View style={styles.cardInfo}>
        <Text style={styles.cardTitle} numberOfLines={1}>
          {item.title}
        </Text>
        <View style={styles.locationRow}>
          <Icon name="location-outline" size={14} color="#180101ff" />
          <Text style={styles.cardLocation} numberOfLines={1}>
            {item.location}
          </Text>
        </View>
        <Text style={{
          color: item.type === 'lost' ? '#ff6b6b' : '#2ecc71',
          fontWeight: 'bold',
          fontSize: 12
        }}>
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
          <Icon name="arrow-back-outline" size={26} color="#150932ff" style={styles.shadowIcon} />
        </TouchableOpacity>

        <Animated.Text
          style={[
            styles.title,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          All Items
        </Animated.Text>

        <View style={{ width: 26 }} />
      </LinearGradient>

      {/* Subtitle */}
      <Text style={styles.subTitle}>
        Track and reunite your lost and found objects easily with Object Tracker!
      </Text>

      {/* List */}
      {items.length === 0 ? (
        <Text style={styles.emptyText}>No items available</Text>
      ) : (
        <FlatList
          data={items}
          keyExtractor={item => item.id}
          renderItem={renderItem}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={{ padding: CARD_MARGIN }}
          showsVerticalScrollIndicator={false}
        />
      )}
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingTop: 50,
    paddingBottom: 15,
  },
  title: {
    color: '#17194fff',
    fontSize: 20,
    fontWeight: 'bold',
    flex: 1,
    textAlign: 'center',
    marginLeft: -20,
    textShadowColor: 'rgba(0,0,0,0.6)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 4,
  },
  shadowIcon: {
    textShadowColor: 'rgba(0,0,0,0.6)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 4,
  },
  subTitle: {
    color: '#01579b',
    fontSize: 14,
    textAlign: 'center',
    marginVertical: 8,
    marginHorizontal: 20,
  },
  emptyText: {
    color: '#01579b',
    textAlign: 'center',
    marginTop: 30,
    fontSize: 16,
  },
  row: {
    justifyContent: 'space-between',
    marginBottom: CARD_MARGIN,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 8,
    marginBottom: CARD_MARGIN,
    width: CARD_WIDTH,
    height:300,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 2 },
  },
  cardImage: {
    width: '92%',
    height: 200,
    marginLeft: '4%',
    marginRight: '4%',
    marginTop: 6,
    borderRadius: 6,
  },
  cardInfo: {
    padding: 8,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#0277bd',
    marginBottom: 4,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  cardLocation: {
    color: '#555',
    fontSize: 12,
    marginLeft: 4,
    flexShrink: 1,
  },
});

export default AllItemsListScreen;