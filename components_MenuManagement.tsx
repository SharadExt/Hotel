import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Modal,
  Alert,
} from 'react-native';
import { useAppContext } from './components_AppContext';
import { MenuItem } from './components_menuData';

type EditMode = 'add' | 'edit';

export function MenuManagement() {
  const { menuItems, updateMenuItem, addMenuItem, deleteMenuItem } = useAppContext();
  const [searchQuery, setSearchQuery] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [editMode, setEditMode] = useState<EditMode>('add');
  const [editIndex, setEditIndex] = useState<number | null>(null);
  const [itemName, setItemName] = useState('');
  const [itemEnglishName, setItemEnglishName] = useState('');
  const [itemPrice, setItemPrice] = useState('');

  const filteredMenuItems = menuItems
    .map((item, index) => ({ item, index }))
    .filter(
      ({ item }) =>
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.englishName.toLowerCase().includes(searchQuery.toLowerCase())
    );

  const resetForm = () => {
    setItemName('');
    setItemEnglishName('');
    setItemPrice('');
    setEditIndex(null);
  };

  const openAddModal = () => {
    resetForm();
    setEditMode('add');
    setModalVisible(true);
  };

  const openEditModal = (index: number, item: MenuItem) => {
    setEditMode('edit');
    setEditIndex(index);
    setItemName(item.name);
    setItemEnglishName(item.englishName);
    setItemPrice(item.price.toString());
    setModalVisible(true);
  };

  const closeModal = () => {
    setModalVisible(false);
    resetForm();
  };

  const handleSave = async () => {
    if (!itemName.trim() || !itemEnglishName.trim() || !itemPrice.trim()) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    const price = parseFloat(itemPrice);
    if (isNaN(price) || price < 0) {
      Alert.alert('Error', 'Please enter a valid price');
      return;
    }

    const newItem: MenuItem = {
      name: itemName.trim(),
      englishName: itemEnglishName.trim(),
      price,
    };

    const duplicateIndex = menuItems.findIndex(
      (item, index) =>
        item.name.toLowerCase() === newItem.name.toLowerCase() &&
        (editMode === 'add' || index !== editIndex)
    );

    if (duplicateIndex !== -1) {
      Alert.alert('Error', 'An item with this name already exists');
      return;
    }

    if (editMode === 'add') {
      await addMenuItem(newItem);
    } else if (editIndex !== null) {
      await updateMenuItem(editIndex, newItem);
    }

    closeModal();
  };

  const handleDelete = (index: number, item: MenuItem) => {
    Alert.alert(
      'Delete Item',
      `Are you sure you want to delete "${item.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deleteMenuItem(index),
        },
      ]
    );
  };

  const renderMenuItem = ({ item, index }: { item: MenuItem; index: number }) => (
    <View style={styles.menuItem}>
      <TouchableOpacity
        style={styles.menuItemInfo}
        onPress={() => openEditModal(index, item)}
      >
        <Text style={styles.menuItemName}>{item.name}</Text>
        <Text style={styles.menuItemEnglishName}>{item.englishName}</Text>
        <Text style={styles.menuItemPrice}>₹{item.price}</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.deleteButton}
        onPress={() => handleDelete(index, item)}
      >
        <Text style={styles.deleteButtonText}>Delete</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.searchInput}
        placeholder="Search menu items..."
        value={searchQuery}
        onChangeText={setSearchQuery}
        placeholderTextColor="gray"
      />

      <FlatList
        data={filteredMenuItems}
        renderItem={({ item: { item, index } }) => renderMenuItem({ item, index })}
        keyExtractor={({ item, index }) => `${item.name}-${index}`}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No menu items found</Text>
        }
      />

      <TouchableOpacity style={styles.addButton} onPress={openAddModal}>
        <Text style={styles.addButtonText}>Add New Item</Text>
      </TouchableOpacity>

      <Modal
        animationType="slide"
        transparent
        visible={modalVisible}
        onRequestClose={closeModal}
      >
        <View style={styles.centeredView}>
          <View style={styles.modalView}>
            <Text style={styles.modalTitle}>
              {editMode === 'add' ? 'Add New Menu Item' : 'Edit Menu Item'}
            </Text>

            <TextInput
              style={styles.input}
              placeholder="Item name (Marathi/Hindi)"
              value={itemName}
              onChangeText={setItemName}
              placeholderTextColor="gray"
            />
            <TextInput
              style={styles.input}
              placeholder="English name"
              value={itemEnglishName}
              onChangeText={setItemEnglishName}
              placeholderTextColor="gray"
            />
            <TextInput
              style={styles.input}
              placeholder="Price"
              value={itemPrice}
              onChangeText={setItemPrice}
              keyboardType="numeric"
              placeholderTextColor="gray"
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.button, styles.buttonCancel]}
                onPress={closeModal}
              >
                <Text style={styles.buttonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.button, styles.buttonSave]}
                onPress={handleSave}
              >
                <Text style={styles.buttonText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  searchInput: {
    height: 40,
    borderColor: 'gray',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 8,
    marginBottom: 16,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
  },
  menuItemInfo: {
    flex: 1,
  },
  menuItemName: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  menuItemEnglishName: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  menuItemPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#4CAF50',
    marginTop: 4,
  },
  deleteButton: {
    backgroundColor: '#ff4444',
    padding: 8,
    borderRadius: 4,
    marginLeft: 8,
  },
  deleteButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  addButton: {
    backgroundColor: '#4CAF50',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 16,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  emptyText: {
    textAlign: 'center',
    color: '#666',
    marginTop: 32,
    fontSize: 16,
  },
  centeredView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalView: {
    backgroundColor: 'white',
    borderRadius: 20,
    paddingHorizontal: 24,
    paddingVertical: 20,
    width: '85%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
  },
  input: {
    height: 44,
    borderColor: 'gray',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    marginBottom: 12,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  button: {
    borderRadius: 8,
    padding: 12,
    minWidth: 100,
    alignItems: 'center',
  },
  buttonCancel: {
    backgroundColor: '#ff4444',
  },
  buttonSave: {
    backgroundColor: '#4CAF50',
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
});
