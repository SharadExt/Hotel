import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, FlatList, StyleSheet, TextInput, Image } from 'react-native';
import { useAppContext } from './components_AppContext';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from './App';
import { MenuItem, OrderItem } from './components_menuData';
import AddItemAlert from './AddItemAlert';
// import { menuData } from './menuData';

type TableDetailsProps = {
  route: RouteProp<RootStackParamList, 'TableDetails'>;
  navigation: StackNavigationProp<RootStackParamList, 'TableDetails'>;
};

export function TableDetails({ route, navigation }: TableDetailsProps) {
  const { tableId, tableName } = route.params;
  const { tables, menuItems, updateTableOrder } = useAppContext();
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddMenu, setShowAddMenu] = useState(false);

  useEffect(() => {
    const table = tables.find(t => t.id === tableId);
    if (table) {
      console.log('sp here is order ',table.order)
      setOrderItems(table.order);
    }
  }, []);

  useEffect(() => {
    updateTableOrder(tableId, orderItems);
  }, [orderItems]);

  const addItemToOrder = (item: MenuItem) => {
    console.log('sp item s ',item)
    setOrderItems(prevItems => {
      const existingItem = prevItems.find(orderItem => orderItem.name === item.name);
      if (existingItem) {
        return prevItems.map(orderItem =>
          orderItem.name === item.name
            ? { ...orderItem, quantity: orderItem.quantity + 1 }
            : orderItem
        );
      }
      return [...prevItems, { ...item, quantity: 1 }];
    });
  };

  const onClearSearch = () => {
    setSearchQuery('')
  }
  const updateItemQuantity = (item: OrderItem, change: number) => {
    setOrderItems(prevItems => {
      const updatedItems = prevItems.map(orderItem =>
        orderItem.name === item.name
          ? { ...orderItem, quantity: Math.max(0, orderItem.quantity + change) }
          : orderItem
      );
      return updatedItems.filter(orderItem => orderItem.quantity > 0);
    });
  };

  const filteredMenuItems = menuItems.filter(item => 
    item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.englishName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const renderMenuItem = ({ item }: { item: MenuItem }) => (
    <TouchableOpacity style={styles.menuItem} onPress={() => addItemToOrder(item)}>
      <Text style={styles.menuItemName}>{item.name}</Text>
      <Text style={styles.menuItemEnglishName}>{item.englishName}</Text>
      <Text style={styles.menuItemPrice}>₹{item.price}</Text>
    </TouchableOpacity>
  );

  const renderOrderItem = ({ item }: { item: OrderItem }) => (
    <View style={styles.orderItem}>
      <Text style={styles.orderItemName}>{item.name}</Text>
      <View style={styles.quantityContainer}>
        <TouchableOpacity onPress={() => updateItemQuantity(item, -1)}>
          <Text style={styles.quantityButton}>-</Text>
        </TouchableOpacity>
        <Text style={styles.orderItemQuantity}>{item.quantity}</Text>
        <TouchableOpacity onPress={() => updateItemQuantity(item, 1)}>
          <Text style={styles.quantityButton}>+</Text>
        </TouchableOpacity>
      </View>
      <Text style={styles.orderItemPrice}>₹{item.price * item.quantity}</Text>
    </View>
  );
  const handleAddItem = (name, price) => {
    console.log("Item Added:", { name, price });
    const newItem: MenuItem = {
      name,
      englishName: name,  // Assuming englishName is the same as name for simplicity
      price: parseFloat(price),  // Convert price to a number
    };
    addItemToOrder(newItem)
    setShowAddMenu(false); // Close the modal after adding the item
  };

  const handleCancel = () => {
    console.log("Item addition canceled");
    setShowAddMenu(false); // Close the modal on cancel
  };
const onAddMenu = () => {
  setShowAddMenu(true)
}
  return (
    <View style={styles.container}>
      {/* <Text style={styles.title}>{tableName}</Text> */}
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search menu items..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        <TouchableOpacity onPress={onClearSearch}>
        <Image
        source={require('./assets/cross.png')} // Replace with your local image path
        style={styles.image}
      />
        </TouchableOpacity>
      </View>
      <View style={styles.menuContainer}>
        {/* <Text style={styles.sectionTitle}>Menu</Text> */}
        <FlatList
          data={filteredMenuItems}
          renderItem={renderMenuItem}
          keyExtractor={(item) => item.name}
        />
      </View>
      <View style={styles.orderContainer}>
        <View style = {{flexDirection:'row', justifyContent:'space-between'}}>
        <Text style={styles.sectionTitle}>Current Order</Text>
        <TouchableOpacity
        style={styles.billButton}
        onPress={() => navigation.navigate('BillingSummary', { tableId })}
      >
        <Text style={styles.billButtonText}>Show Bill</Text>
      </TouchableOpacity>
        <TouchableOpacity onPress={onAddMenu}>
        <Text style={styles.customOrder}>Add + </Text>
        </TouchableOpacity>
       
        </View>
        <FlatList
          data={orderItems}
          renderItem={renderOrderItem}
          keyExtractor={(item) => item.name}
        />
      </View>
      <AddItemAlert
          visible={showAddMenu}
          onAddItem={handleAddItem}
          onCancel={handleCancel}
        />
      
      
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  searchContainer: {
    marginBottom: 16,
    flexDirection:'row',
    justifyContent:'space-between',
    alignItems:'center'
  },
  searchInput: {
    height: 40,
    borderColor: 'gray',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 8,
    flex: 1
  },
  menuContainer: {
    flex: 0.5,
  },
  orderContainer: {
    flex: 1,
    paddingTop: 13
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  customOrder: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
    color: 'green'
  },
  menuItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
  },
  menuItemName: {
    fontSize: 16,
    flex: 1,
  },
  menuItemEnglishName: {
    fontSize: 14,
    color: '#666',
    flex: 1,
  },
  menuItemPrice: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  orderItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
  },
  orderItemName: {
    fontSize: 16,
    flex: 1,
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  quantityButton: {
    fontSize: 20,
    fontWeight: 'bold',
    paddingHorizontal: 8,
  },
  orderItemQuantity: {
    fontSize: 16,
    marginHorizontal: 8,
  },
  orderItemPrice: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  billButton: {
    backgroundColor: '#4CAF50',
    padding: 3,
    borderRadius: 8,
    alignItems: 'center',
    // marginTop: 16,
  },
  billButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  image: {
    width: 24,
    height: 24,
    resizeMode: 'contain', // Adjust as needed (cover, contain, stretch, etc.)
  },
});