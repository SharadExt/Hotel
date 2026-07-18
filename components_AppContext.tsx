import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MenuItem, menuData } from './components_menuData';

const MENU_STORAGE_KEY = 'menuItems';

type Table = {
  id: number;
  name: string;
  status: 'Available' | 'Occupied';
  phone: string;
  order: OrderItem[];
  isPaid: boolean;
};

type OrderItem = {
  englishName: any;
  name: string;
  price: number;
  quantity: number;
};

type AppContextType = {
  tables: Table[];
  menuItems: MenuItem[];
  addTable: (name: string, phone: string) => Promise<void>;
  deleteTable: (id: number) => Promise<void>;
  updateTableOrder: (tableId: number, order: OrderItem[]) => Promise<void>;
  updateTableName: (tableId: number, newName: string) => Promise<void>;
  updateTablePaidStatus: (tableId: number, isPaid: boolean) => Promise<void>;
  updateMenuItem: (index: number, item: MenuItem) => Promise<void>;
  addMenuItem: (item: MenuItem) => Promise<void>;
  deleteMenuItem: (index: number) => Promise<void>;
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [tables, setTables] = useState<Table[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>(menuData);

  useEffect(() => {
    loadTables();
    loadMenu();
  }, []);

  const loadTables = async () => {
    try {
      const storedTables = await AsyncStorage.getItem('tables');
      if (storedTables) {
        setTables(JSON.parse(storedTables));
      } else {
        setTables([]); // Initialize with an empty array if no stored tables
      }
    } catch (error) {
      console.error('Error loading tables:', error);
      setTables([]); // Initialize with an empty array in case of error
    }
  };

  const saveTables = async (tablesToSave: Table[]) => {
    try {
      await AsyncStorage.setItem('tables', JSON.stringify(tablesToSave));
    } catch (error) {
      console.error('Error saving tables:', error);
    }
  };

  const loadMenu = async () => {
    try {
      const storedMenu = await AsyncStorage.getItem(MENU_STORAGE_KEY);
      if (storedMenu) {
        setMenuItems(JSON.parse(storedMenu));
      } else {
        setMenuItems(menuData);
        await saveMenu(menuData);
      }
    } catch (error) {
      console.error('Error loading menu:', error);
      setMenuItems(menuData);
    }
  };

  const saveMenu = async (itemsToSave: MenuItem[]) => {
    try {
      await AsyncStorage.setItem(MENU_STORAGE_KEY, JSON.stringify(itemsToSave));
    } catch (error) {
      console.error('Error saving menu:', error);
    }
  };

  const updateMenuItem = async (index: number, item: MenuItem) => {
    const updatedMenu = menuItems.map((menuItem, i) =>
      i === index ? item : menuItem
    );
    setMenuItems(updatedMenu);
    await saveMenu(updatedMenu);
  };

  const addMenuItem = async (item: MenuItem) => {
    const updatedMenu = [...menuItems, item];
    setMenuItems(updatedMenu);
    await saveMenu(updatedMenu);
  };

  const deleteMenuItem = async (index: number) => {
    const updatedMenu = menuItems.filter((_, i) => i !== index);
    setMenuItems(updatedMenu);
    await saveMenu(updatedMenu);
  };

  const addTable = async (name: string, phone: string) => {
    const newId = Math.max(0, ...tables.map(t => t.id)) + 1;
    const newTable: Table = {
      id: newId,
      name: name,
      status: 'Available',
      phone: phone,
      order: [],
      isPaid: false,
    };
    const updatedTables = [...tables, newTable];
    setTables(updatedTables);
    await saveTables(updatedTables);
  };

  const deleteTable = async (id: number) => {
    const updatedTables = tables.filter(table => table.id !== id);
    setTables(updatedTables);
    await saveTables(updatedTables);
  };

  const updateTableOrder = async (tableId: number, order: OrderItem[]) => {
    const updatedTables = tables.map(table => 
      table.id === tableId ? { ...table, order, status: order.length > 0 ? 'Occupied' : 'Available' } : table
    );
    setTables(updatedTables);
    await saveTables(updatedTables);
  };

  const updateTableName = async (tableId: number, newName: string) => {
    const updatedTables = tables.map(table =>
      table.id === tableId ? { ...table, name: newName } : table
    );
    setTables(updatedTables);
    await saveTables(updatedTables);
  };

  const updateTablePaidStatus = async (tableId: number, isPaid: boolean) => {
    const updatedTables = tables.map(table =>
      table.id === tableId ? { ...table, isPaid } : table
    );
    setTables(updatedTables);
    await saveTables(updatedTables);
  };

  return (
    <AppContext.Provider value={{
      tables,
      menuItems,
      addTable,
      deleteTable,
      updateTableOrder,
      updateTableName,
      updateTablePaidStatus,
      updateMenuItem,
      addMenuItem,
      deleteMenuItem,
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};

