import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
// import { TableList } from './components/TableList';
import { TableDetails } from './components_TableDetails';
import { BillingSummary } from './components_BillingSummary';
// import { AppProvider } from './components_AppContext';
import { TableList } from './components_TableList';
import { MenuManagement } from './components_MenuManagement';
import { AppProvider } from './components_AppContext';
// import { AppProvider } from './components_AppContext';

export type RootStackParamList = {
  Tables: undefined;
  TableDetails: { tableId: number; tableName: string };
  BillingSummary: { tableId: number };
  MenuManagement: undefined;
};

const Stack = createStackNavigator<RootStackParamList>();

export default function App() {
  return (
    <AppProvider>
      <NavigationContainer>
        <Stack.Navigator initialRouteName="Tables">
          <Stack.Screen name="Tables" component={TableList} options={{ title: 'Tables' }} />
          <Stack.Screen 
            name="TableDetails" 
            component={TableDetails} 
            options={({ route }) => ({ title: route.params.tableName })}
          />
          <Stack.Screen name="BillingSummary" component={BillingSummary} options={{ title: 'Bill Summary' }} />
          <Stack.Screen name="MenuManagement" component={MenuManagement} options={{ title: 'Manage Menu' }} />
        </Stack.Navigator>
      </NavigationContainer>
    </AppProvider>
  );
}