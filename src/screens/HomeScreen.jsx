import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Image,
  Alert,
  Modal,
  Pressable,
  Animated,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import firestore from '@react-native-firebase/firestore';
import storage from '@react-native-firebase/storage';
import LinearGradient from 'react-native-linear-gradient';

// 👇 Map screen import
import LostItemsMapScreen from './LostItemsMapScreen';

const HomeScreen = ({ navigation }) => {
  const [items, setItems] = useState([]);
  const [menuVisibleFor, setMenuVisibleFor] = useState(null);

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
    const unsubscribeLost = firestore()
      .collection('lost_items')
      .orderBy('timestamp', 'desc')
      .onSnapshot(snapshot => {
        const lostData = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
          type: 'lost',
        }));

        firestore()
          .collection('found_items')
          .orderBy('timestamp', 'desc')
          .get()
          .then(foundSnapshot => {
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
          })
          .catch(error => {
            console.error('Error fetching found items: ', error);
            setItems(lostData);
          });
      });

    return () => unsubscribeLost();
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
            await firestore()
              .collection(item.type === 'lost' ? 'lost_items' : 'found_items')
              .doc(item.id)
              .delete();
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
      onPress={() => navigation.navigate('ItemDetails', { item })}
    >
      {item.image ? (
        <Image source={{ uri: item.image }} style={styles.cardImage} />
      ) : (
        <View
          style={[
            styles.cardImage,
            { justifyContent: 'center', alignItems: 'center', backgroundColor: '#d6ecff' },
          ]}
        >
          <Text style={{ color: '#5a5a5a' }}>No Image</Text>
        </View>
      )}
      <View style={styles.cardInfo}>
        <Text style={styles.cardTitle}>{item.title}</Text>
        <Text style={styles.cardText}>{item.location}</Text>
        <Text style={styles.cardText}>{item.description?.slice(0, 50)}...</Text>
        <Text
          style={{
            color: item.type === 'lost' ? '#ff6b6b' : '#2ecc71',
            fontWeight: 'bold',
          }}
        >
          {item.type === 'lost' ? 'Lost Item' : 'Found Item'}
        </Text>
      </View>

      <TouchableOpacity
        style={styles.menuBtn}
        onPress={(e) => {
          e.stopPropagation();
          setMenuVisibleFor(item.id === menuVisibleFor ? null : item.id);
        }}
      >
        <Icon name="ellipsis-vertical" size={22} color="#0b0201ff" />
      </TouchableOpacity>

      <Modal
    transparent={true}
    animationType="fade"
    visible={menuVisibleFor === item.id}
    onRequestClose={() => setMenuVisibleFor(null)}
  >
    <Pressable style={styles.modalOverlay} onPress={() => setMenuVisibleFor(null)}>
      <LinearGradient
        colors={['#e0f7fa', '#b2ebf2']}
        style={styles.menuModal}
      >
        <Icon name="options-outline" size={40} color="#005082" style={{ marginBottom: 8 }} />
        <Text style={styles.modalTitle}>Choose Action</Text>

        <TouchableOpacity
          style={styles.menuOption}
          onPress={() => {
            setMenuVisibleFor(null);
            navigation.navigate(item.type === 'lost' ? 'LostItemPost' : 'FoundItemPost', { item });
          }}
        >
          <Icon name="create-outline" size={20} color="#007bff" />
          <Text style={[styles.menuOptionText, { color: '#007bff' }]}>Edit</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuOption}
          onPress={() => {
            setMenuVisibleFor(null);
            handleDelete(item);
          }}
        >
          <Icon name="trash-outline" size={20} color="#ff6b6b" />
          <Text style={[styles.menuOptionText, { color: '#ff6b6b' }]}>Delete</Text>
        </TouchableOpacity>
      </LinearGradient>
    </Pressable>
  </Modal>
    </TouchableOpacity>
  );

  return (
    <LinearGradient colors={['#e0f7fa', '#b2ebf2', '#80deea']} style={styles.container}>
      {/* Top Bar */}
      <LinearGradient colors={['#4facfe', '#00f1feae']} style={styles.topBar}>
        <Icon name="home-outline" size={28} color="#150f37ff"  />
        <Animated.Text
          style={[
            styles.title,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          Welcome to Object Tracker
        </Animated.Text>
        <TouchableOpacity onPress={() => navigation.navigate('Settings')}>
          <Icon name="settings-outline" size={28} color="#1c0c36f8"  />
        </TouchableOpacity>
      </LinearGradient>

      {/* Recent Posts */}
      <View style={styles.body}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Posts</Text>
          <TouchableOpacity
            style={{ flexDirection: 'row', alignItems: 'center' }}
            onPress={() => navigation.navigate('AllItemsList')}
          >
            <Text style={styles.viewAllText}>View All</Text>
            <Icon name="chevron-forward" size={16} color="#0277bd" style={{ marginLeft: 4 }} />
          </TouchableOpacity>
        </View>

        {items.length === 0 ? (
          <Text style={styles.emptyText}>No items posted yet.</Text>
        ) : (
          <FlatList
            data={items.slice(0, 6)}
            keyExtractor={(item) => item.id}
            renderItem={renderItem}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingVertical: 8 }}
          />
        )}
      </View>

      {/* Map Section */}
<View style={{ paddingHorizontal: 10, marginBottom: 2 }}>
  <Text style={styles.sectionTitle}>Find Nearby Items!</Text>
</View>

<View style={styles.mapContainer}>
  <LostItemsMapScreen embedded />
</View>
      

      {/* Bottom Navigation */}
      <LinearGradient colors={['#4facfe', '#00f1fe62']} style={styles.bottomNav}>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('Lost')}>
          <Icon name="alert-circle-outline" size={24} color="#030109ff" />
          <Text style={styles.navText}>Lost</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('Search')}>
          <Icon name="search-outline" size={24} color="#030109ff" />
          <Text style={styles.navText}>Search</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.centerButton} onPress={() => navigation.navigate('LostItemPost')}>
          <Icon name="add" size={30} color="#fefdfeff" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('Found')}>
          <Icon name="checkbox-outline" size={24} color="#030109ff" />
          <Text style={styles.navText}>Found</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('Profile')}>
          <Icon name="person-circle-outline" size={24} color="#030109c8" />
          <Text style={styles.navText}>Profile</Text>
        </TouchableOpacity>
      </LinearGradient>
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
    textShadowRadius: 4,
  },
  shadowIcon: {
    textShadowColor: 'rgba(0,0,0,0.6)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 4,
  },
  body: { flex: 1, padding: 10 },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
    paddingHorizontal: 2,
  },
  sectionTitle: {
    color: '#01080eff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  viewAllText: {
    color: '#011d38ff',
    fontSize: 14,
    fontWeight: '600',
  },
  emptyText: {
    color: '#031420ff',
    textAlign: 'center',
    marginTop: 30,
    fontSize: 16,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 8,
    marginRight: 12,
    width: 160,
    height: 270,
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
  cardInfo: {
    padding: 10,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0277bd',
  },
  cardText: {
    color: '#555',
    fontSize: 12,
  },
  mapContainer: {
    height: 390,
    margin: 10,
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: '#ccc',
    borderWidth: 2,
    borderColor: '#71848e72',
    marginBottom:-60,
  },
  bottomNav: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingVertical: 10,
  },
  navItem: { alignItems: 'center' },
  navText: {
    color: '#060b35ff',
    fontSize: 12,
    marginTop: 2,
  },
  centerButton: {
    backgroundColor: '#03a9f4',
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: -30,
    borderWidth: 3,
    borderColor: '#e9eaf0ff',
  },
  
  menuBtn: {
    position: 'absolute',
    right: 5,
    top: 10,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(14, 13, 13, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  menuModal: {
  width: 300,
  padding: 20,
  borderRadius: 15,
  alignItems: 'center',
  borderWidth: 2,
  borderColor: '#0074D9',
  shadowColor: '#000',
  shadowOpacity: 0.25,
  shadowOffset: { width: 0, height: 4 },
  shadowRadius: 6,
  elevation: 8,
},
modalTitle: {
  fontSize: 18,
  fontWeight: 'bold',
  color: '#003366',
  marginBottom: 12,
},
menuOption: {
  flexDirection: 'row',
  alignItems: 'center',
  backgroundColor: '#ffffffcc',
  paddingVertical: 10,
  paddingHorizontal: 15,
  borderRadius: 10,
  marginVertical: 6,
  width: '100%',
  justifyContent: 'center',
},
menuOptionText: {
  fontSize: 16,
  fontWeight: '600',
  marginLeft: 8,
},
});

export default HomeScreen;