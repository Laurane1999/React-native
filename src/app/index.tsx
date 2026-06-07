import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Icon from 'react-native-vector-icons/Feather';
import MaterialIcon from 'react-native-vector-icons/MaterialIcons';
import IonIcon from 'react-native-vector-icons/Ionicons';
import FontAwesomeIcon from 'react-native-vector-icons/FontAwesome';

interface Etudiant {
  id: number;
  name: string;
  email: string;
  phone: string;
  website: string;
  address: { city: string };
}

export default function App() {
  const [etudiants, setEtudiants] = useState<Etudiant[]>([]);
  const [chargement, setChargement] = useState(true);
  const [recherche, setRecherche] = useState('');
  const [favoris, setFavoris] = useState<number[]>([]);
  const [etudiantSelectionne, setEtudiantSelectionne] = useState<Etudiant | null>(null);

  useEffect(() => {
    fetch('https://jsonplaceholder.typicode.com/users')
      .then(res => res.json())
      .then(data => {
        setEtudiants(data);
        setChargement(false);
      });
  }, []);

  useEffect(() => {
    AsyncStorage.getItem('favoris').then(saved => {
      if (saved) setFavoris(JSON.parse(saved));
    });
  }, []);

  const toggleFavoris = async (id: number) => {
    const nouveaux = favoris.includes(id)
      ? favoris.filter(f => f !== id)
      : [...favoris, id];
    setFavoris(nouveaux);
    await AsyncStorage.setItem('favoris', JSON.stringify(nouveaux));
  };

  const filtres = etudiants.filter(e =>
    e.name.toLowerCase().includes(recherche.toLowerCase())
  );

  if (etudiantSelectionne) {
    return (
      <ScrollView style={styles.container}>
        <TouchableOpacity onPress={() => setEtudiantSelectionne(null)} style={styles.back}>
          <IonIcon name="arrow-back" size={24} color="white" />
          <Text style={styles.backText}> Retour</Text>
        </TouchableOpacity>

        <View style={styles.detailCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{etudiantSelectionne.name[0]}</Text>
          </View>
          <Text style={styles.detailName}>{etudiantSelectionne.name}</Text>

          <TouchableOpacity
            style={styles.favBtn}
            onPress={() => toggleFavoris(etudiantSelectionne.id)}>
            <FontAwesomeIcon
              name={favoris.includes(etudiantSelectionne.id) ? "star" : "star-o"}
              size={20}
              color="white"
            />
            <Text style={styles.favBtnText}>
              {favoris.includes(etudiantSelectionne.id) ? ' Retirer des favoris' : ' Ajouter aux favoris'}
            </Text>
          </TouchableOpacity>

          <View style={styles.row}>
            <Icon name="mail" size={20} color="#666" style={styles.iconRow} />
            <Text style={styles.label}>Email :</Text>
            <Text style={styles.value}>{etudiantSelectionne.email}</Text>
          </View>
          <View style={styles.row}>
            <Icon name="phone" size={20} color="#666" style={styles.iconRow} />
            <Text style={styles.label}>Tél :</Text>
            <Text style={styles.value}>{etudiantSelectionne.phone}</Text>
          </View>
          <View style={styles.row}>
            <Icon name="map-pin" size={20} color="#666" style={styles.iconRow} />
            <Text style={styles.label}>Ville :</Text>
            <Text style={styles.value}>{etudiantSelectionne.address?.city || 'N/A'}</Text>
          </View>
          <View style={styles.row}>
            <Icon name="globe" size={20} color="#666" style={styles.iconRow} />
            <Text style={styles.label}>Site :</Text>
            <Text style={styles.value}>{etudiantSelectionne.website || 'N/A'}</Text>
          </View>
        </View>
      </ScrollView>
    );
  }

  if (chargement) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.searchContainer}>
        <Icon name="search" size={20} color="#666" style={styles.searchIcon} />
        <TextInput
          style={styles.search}
          placeholder="Rechercher un étudiant..."
          value={recherche}
          onChangeText={setRecherche}
        />
      </View>

      <FlatList
        data={filtres}
        keyExtractor={item => item.id.toString()}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => setEtudiantSelectionne(item)}>
            <View style={styles.cardHeader}>
              <View style={styles.cardAvatar}>
                <Text style={styles.cardAvatarText}>{item.name[0]}</Text>
              </View>
              <View style={styles.cardContent}>
                <Text style={styles.name}>{item.name}</Text>
                <View style={styles.cardRow}>
                  <Icon name="mail" size={14} color="#666" />
                  <Text style={styles.email}>{item.email}</Text>
                </View>
                <View style={styles.cardRow}>
                  <Icon name="phone" size={14} color="#666" />
                  <Text style={styles.phone}>{item.phone}</Text>
                </View>
              </View>
              {favoris.includes(item.id) && (
                <FontAwesomeIcon name="star" size={20} color="gold" style={styles.cardStar} />
              )}
            </View>
          </TouchableOpacity>
        )}
        ListEmptyComponent={<Text style={styles.empty}>Aucun étudiant</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  
  searchContainer: {
    backgroundColor: '#fff',
    margin: 16,
    marginBottom: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  searchIcon: { marginRight: 8 },
  search: { flex: 1, paddingVertical: 12, fontSize: 16 },
  
  card: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginVertical: 6,
    padding: 12,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center' },
  cardAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  cardAvatarText: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  cardContent: { flex: 1 },
  cardRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  cardStar: { position: 'absolute', top: 0, right: 0 },
  
  name: { fontSize: 16, fontWeight: 'bold' },
  email: { fontSize: 13, color: '#666', marginLeft: 6 },
  phone: { fontSize: 13, color: '#666', marginLeft: 6 },
  empty: { textAlign: 'center', marginTop: 50, fontSize: 16, color: '#666' },
  
  back: { 
    padding: 16, 
    paddingTop: 60, 
    backgroundColor: '#007AFF',
    flexDirection: 'row',
    alignItems: 'center',
  },
  backText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  
  detailCard: { margin: 16, backgroundColor: '#fff', borderRadius: 12, padding: 20, alignItems: 'center' },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  avatarText: { color: '#fff', fontSize: 32, fontWeight: 'bold' },
  detailName: { fontSize: 22, fontWeight: 'bold', marginBottom: 16, textAlign: 'center' },
  
  favBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#007AFF',
    padding: 12,
    borderRadius: 10,
    marginBottom: 20,
    width: '100%',
  },
  favBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  
  row: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    paddingVertical: 12, 
    borderBottomWidth: 1, 
    borderBottomColor: '#eee',
    width: '100%',
  },
  iconRow: { marginRight: 8 },
  label: { fontWeight: 'bold', width: 50, fontSize: 15 },
  value: { flex: 1, fontSize: 15, color: '#333' },
});