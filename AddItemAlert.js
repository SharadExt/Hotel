import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, Modal, Button, StyleSheet, Alert } from 'react-native';

const AddItemAlert = ({ visible, onAddItem, onCancel }) => {
  const [itemName, setItemName] = useState('');
  const [itemPrice, setItemPrice] = useState('');

  useEffect(() => {
    if (!visible) {
      // Reset fields when modal is closed
      setItemName('');
      setItemPrice('');
    }
  }, [visible]);

  const handleAddItem = () => {
    if (itemName.trim() === '' || itemPrice.trim() === '') {
      Alert.alert('Error', 'Please add item name and price');
    } else {
      onAddItem(itemName, itemPrice);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.modalContainer}>
        <View style={styles.modalContent}>
          <Text style={styles.title}>Enter Item Details</Text>
          
          <TextInput
            placeholder="Name"
            style={styles.input}
            value={itemName}
            onChangeText={setItemName}
            placeholderTextColor={'gray'}
          />

          <TextInput
            placeholder="Price"
            style={styles.input}
            keyboardType="numeric"
            value={itemPrice}
            onChangeText={setItemPrice}
            placeholderTextColor={'gray'}
          />

          <View style={styles.buttonContainer}>
            <Button title="Cancel" onPress={() => {
              onCancel();
              setItemName('');
              setItemPrice('');
            }} />
            <Button title="Add Item" onPress={handleAddItem} />
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    margin: 20,
    padding: 20,
    backgroundColor: 'white',
    borderRadius: 10,
    elevation: 5,
  },
  title: {
    fontSize: 18,
    marginBottom: 15,
    textAlign: 'center',
  },
  input: {
    borderBottomWidth: 1,
    borderColor: 'gray',
    marginBottom: 15,
    padding: 10,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
});

export default AddItemAlert;
