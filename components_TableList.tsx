import React, { useState, useRef } from 'react';
import { View, Text, TouchableOpacity, FlatList, StyleSheet, Modal, TextInput, Alert, Linking } from 'react-native';
import { useAppContext } from './components_AppContext';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from './App';
import SendBillingViaEmail from './SendBillingViaEmail';
// import RNPrint from 'react-native-print';
import { Swipeable } from 'react-native-gesture-handler';

type TableListProps = {
  navigation: StackNavigationProp<RootStackParamList, 'Tables'>;
};

export function TableList({ navigation }: TableListProps) {
  const { tables, addTable, deleteTable, updateTableName, updateTablePaidStatus } = useAppContext();
  const [isModalVisible, setModalVisible] = useState(false);
  const [isSendBill, setIsSendBill] = useState(false);
  const [newTableName, setNewTableName] = useState('');
  const [newTablePhone, setNewTablePhone] = useState('');
  const [shareModalVisible, setShareModalVisible] = useState(false);
  const [selectedTableId, setSelectedTableId] = useState<number | null>(null);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [renameModalVisible, setRenameModalVisible] = useState(false);
  const [renameTableId, setRenameTableId] = useState<number | null>(null);
  const [newRenameTableName, setNewRenameTableName] = useState('');

  const swipeableRefs = useRef<{ [key: number]: Swipeable | null }>({});

  const renderRightActions = (tableId: number) => (
    <TouchableOpacity
      style={styles.renameButton}
      onPress={() => handleRenameTable(tableId)}
    >
      <Text style={styles.buttonText}>Rename</Text>
    </TouchableOpacity>
  );

  const handleRenameTable = (tableId: number) => {
    const table = tables.find(t => t.id === tableId);
    if (table) {
      setRenameTableId(tableId);
      setNewRenameTableName(table.name);
      setRenameModalVisible(true);
    }
  };

  const confirmRenameTable = () => {
    if (renameTableId !== null && newRenameTableName.trim()) {
      updateTableName(renameTableId, newRenameTableName.trim());
      setRenameModalVisible(false);
      setRenameTableId(null);
      setNewRenameTableName('');
    }
  };

  const renderTableItem = ({ item }: { item: Table }) => {
    return (
      <Swipeable
        ref={(ref) => (swipeableRefs.current[item.id] = ref)}
        renderRightActions={() => renderRightActions(item.id)}
        onSwipeableOpen={() => {
          Object.keys(swipeableRefs.current).forEach((key) => {
            if (parseInt(key) !== item.id) {
              swipeableRefs.current[parseInt(key)]?.close();
            }
          });
        }}
      >
        <View style={[
          styles.tableItem, 
          { backgroundColor: item.isPaid ? '#e6e6e6' : (item.status === 'Available' ? '#e6ffe6' : '#ffe6e6') }
        ]}>
          <TouchableOpacity
            style={styles.tableInfo}
            onPress={() => navigation.navigate('TableDetails', { tableId: item.id, tableName: item.name })}
          >
            <Text style={styles.tableName}>{item.name}{item.isPaid ? ' (Paid)' : ''}</Text>
            {!item.isPaid && <Text style={styles.tableStatus}>{item.status}</Text>}
          </TouchableOpacity>
          <View style={styles.buttonContainer}>
            {!item.isPaid && (
              <TouchableOpacity style={styles.shareButton} onPress={() => handlePaidBill(item.id)}>
                <Text style={styles.buttonText}>Paid</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity style={styles.deleteButton} onPress={() => showDeleteConfirmation(item.id)}>
              <Text style={styles.buttonText}>Delete</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Swipeable>
    );
  };

  const showDeleteConfirmation = (id: number) => {
    Alert.alert(
      'Delete Confirmation',
      'Are you sure you want to delete this item?',
      [
        {
          text: 'Cancel',
          onPress: () => console.log('Delete Canceled'),
          style: 'cancel',
        },
        {
          text: 'Delete',
          onPress: () => deleteTable(id),
          style: 'destructive'
        },
      ],
      { cancelable: true }
    );
  };

  const handleAddTable = () => {
    if (newTableName.trim()) {
      addTable(newTableName.trim(), newTablePhone);
      setNewTableName('');
      setPhoneNumber('')
      setNewTablePhone('')
      setModalVisible(false);
    }
  };

  const handleMailCallback = () => {
    setIsSendBill(false);
  };

  const handleShareBill = (tableId: number) => {
    setSelectedTableId(tableId);
    const table = tables.find(t => t.id === tableId);
    if (table && table.phone) {
      setPhoneNumber(table.phone);
    } else {
      setPhoneNumber('');
    }
    setShareModalVisible(true);
  };

  const handlePaidBill = (tableId: number) => {
    updateTablePaidStatus(tableId, true);
  };

  const sendWhatsAppMessage = async () => {
    if (selectedTableId === null) return;

    const table = tables.find(t => t.id === selectedTableId);
    if (!table) return;

    let message = `Welcome to Hotel Kashyapi:- Bill for ${table.name}:\n\n`;
    let total = 0;

    table.order.forEach(item => {
      const itemTotal = item.price * item.quantity;
      message += `${item.name} x${item.quantity}: ₹${itemTotal}\n`;
      total += itemTotal;
    });

    message += `\nTotal: ₹${total}\n\nYou can pay online via PhonePe or Google Pay at below number\n9767234079.\n\nThanks for visiting`;

    const phoneNumberWithCountryCode = phoneNumber.startsWith('+') ? phoneNumber : `+91${phoneNumber}`;
    const whatsappUrl = `whatsapp://send?phone=${phoneNumberWithCountryCode}&text=${encodeURIComponent(message)}`;

    Linking.canOpenURL(whatsappUrl)
      .then(supported => {
        if (!supported) {
          Alert.alert('Error', 'WhatsApp is not installed on this device');
        } else {
          return Linking.openURL(whatsappUrl);
        }
      })
      .catch(err => console.error('An error occurred', err));

    setShareModalVisible(false);
    setPhoneNumber('');
    setSelectedTableId(null);
  };
  const onPrintComplete = () => {
    console.log('Print process completed.');
    setShareModalVisible(false);
    setPhoneNumber('');
    setSelectedTableId(null);
  };
  const handlePrint = async (message: string) => {

 
  };

  const sendPrintBill = () => {
    if (selectedTableId === null) return;

    const table = tables.find(t => t.id === selectedTableId);
    if (!table) return;

    let total = 0;
    const qrCodeBase64 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAcIAAAHCAQAAAABUY/ToAAADk0lEQVR4nO2cXYrjOhBGT10L+lGGXkAvxd7ZpZd0d2AvJQsYsB8DMnUfJPknyTAwJHQSvnpoOrYOskGUquory5y/s/GfvwRBpEiRIkWKFCny+UgrFmA0M7MWzCxgPYvlIf1cR/U//LQin4vE3d3p3N19atx9AroJICZ8iO50E5S76+Dhtd5T5OPJufgX66OXVK2bwPo5ADGR75qF+80p8j3IcHVl/kzODD62v3Dmz/zfHecU+ebk2C7FI/17Clgfz0Z3+nAfHjenyJcmqx+KDswAccLGrxScuUkwf7p1/y3mAPuC5Gu9p8iHk2s2RncK0J0+3HrA+ny/cetZclp2rzlFvgmZ/dBB8CjJvEPCx7bJ1/xi1Iu9p8jHkTW3nwAoub27J2qW37gPsf7MQ5Tbi9ybr0bn7hAT9Y/nSNp9ajz/XItEWkMiVytLYmLvaYboXsqLeXElSmURUI1R5NGKVzmuHGh828aKg0J1apE3bVtDlJWzXqubF1TBg25qtIZEXtjBD5XQObubbPFwd1BMLfLKLvOyYY2ksx+q0VJ1UEnxkMib5Ng2NSWbzYrwOgcYcwMI2QUxts/wtCKfitz3fgwHP1T7QWBXH1I8JPLKSp16NKBzgDmkfI35M1k3pJCljyypcTb/uacV+dRk4/5tZrkWBGB9PJt/24dT9I/FGNtVQ3vR9xR5dzL7ISNOWOdg3bAEuqnN6pgRJyCmddyPPq3IZyS5yrwmyNH1rjq91h0B5WUiL6zUgmKRyraMfief7dqrVR8SeWUXelmuAAElBysKR6oKPsgPibxJ5lg5Jszs4yDeszWiQfFX95lT5JuQNVYGYG5zEz4Ann+ymI/t5DAvBoSk3F7k0Wo8lNZtrLls9tj3D3lC8ZDIo216WV0v1NB5aqpuz9ZdhOIhkb8lczzU17TeeoDxq4TT1q/R9R3nFPkG5PFb6e1yU/sY10a07Yb2MpEH86NtPYvl7sROac1LSmtI5DW5nfvhQ/7A/mw5jx/bxv37K5FbQWDRuR8iL+ywl5WU7LB5sVM9av4mPyRyZ1teVrasae2s3ull+3hIeZnIP5GL+RDP5sMcKP0gm8wxPWZOkS9MXp0dM3451p0C1g1OPsKB+Ct450twOOt7e5G3yVhr0gNk+aweFrOY+ylg/Rywfm0AedH3FHl/8vAd0C4KSqugf/G9PapTizya+Z/H3DSdcS5SpEiRIkWKfBPyf1xROKMMf3n8AAAAAElFTkSuQmCC';

    // Format the bill in HTML
    let message = `
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; }
            .bill-header { font-size: 30px; font-weight: normal; text-align: center; }
            .bill-table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            .bill-table th, .bill-table td { padding: 8px 12px; border: 1px solid #ddd; text-align: left; font-size: 40px; }
            .bill-total { font-size: 40px; font-weight: normal; text-align: right; margin-top: 10px; }
            .qr-code { text-align: center; }
          </style>
        </head>
        <body>
          <div class="bill-header" style="font-family: 'Arial', sans-serif; font-size: 40px;">
    Hotel Kashyapi: Bill ${table.name}
</div>
          <table class="bill-table">
            <thead>
              <tr>
                
                <th>Item Name</th>
                <th>Qty</th>
                <th>Price</th>
              </tr>
            </thead>
            <tbody>`;

    table.order.forEach(item => {
      const itemTotal = item.price * item.quantity;
      message += `
              <tr>
                
                <td>${item.englishName}</td>
                <td>    ${item.quantity}</td>
                <td>₹${itemTotal}</td>
              </tr>`;
      total += itemTotal;
    });

    message += `
            </tbody>
          </table>
          <div class="bill-total">Total: ₹${total}</div>
          <div class="qr-code">
            <h2 style="font-size: 40px;">Pay Online: 9767234079 OR<br>Use Scanner to Pay</h2>

            <img src="${qrCodeBase64}" alt="PhonePe QR Code" width="650" height="650" />
          </div>
          
        </body>
      </html>`;

    handlePrint(message);


  };
  const renderSectionHeader = ({ section }: { section: { title: string } }) => (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionHeaderText}>{section.title}</Text>
    </View>
  );

  const sections = [
    { title: 'Unpaid Tables', data: tables.filter(table => !table.isPaid) },
    { title: 'Paid Tables', data: tables.filter(table => table.isPaid) },
  ];

  return (
    <View style={styles.container}>
      <FlatList
        data={sections}
        renderItem={({ item }) => (
          <>
            {renderSectionHeader({ section: item })}
            <FlatList
              data={item.data}
              renderItem={renderTableItem}
              keyExtractor={(table) => table.id.toString()}
            />
          </>
        )}
        keyExtractor={(item) => item.title}
      />
      <View style={styles.bottomButtons}>
        <TouchableOpacity style={styles.addButton} onPress={() => setIsSendBill(true)}>
          <Text style={styles.addButtonText}>Send Mail</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => navigation.navigate('MenuManagement')}
        >
          <Text style={styles.addButtonText}>Manage Menu</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.addButton} onPress={() => setModalVisible(true)}>
          <Text style={styles.addButtonText}>Add Table</Text>
        </TouchableOpacity>
      </View>
      {isSendBill && <SendBillingViaEmail handleMailCallBack={handleMailCallback} />}


      <Modal
        animationType="slide"
        transparent={true}
        visible={isModalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.centeredView}>
          <View style={styles.modalView}>
            <Text style={styles.modalTitle}>Add New Table</Text>
            <TextInput
              style={styles.input}
              onChangeText={setNewTableName}
              value={newTableName}
              placeholder="Enter table name"
              placeholderTextColor={'gray'}
            />
            <TextInput
              style={styles.input}
              onChangeText={setNewTablePhone}
              value={newTablePhone}
              placeholder="Whatsapp number"
              placeholderTextColor={'gray'}
              keyboardType="phone-pad"
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.button, styles.buttonCancel]}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.textStyle}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.button, styles.buttonAdd]}
                onPress={handleAddTable}
              >
                <Text style={styles.textStyle}>Add</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        animationType="slide"
        transparent={true}
        visible={shareModalVisible}
        onRequestClose={() => setShareModalVisible(false)}
      >
        <View style={styles.centeredView}>
          <View style={styles.modalView}>
            <TouchableOpacity
              style={[styles.button, styles.buttonAdd, { backgroundColor: 'blue', marginBottom: 10 }]}
              onPress={sendPrintBill}
            >
              <Text style={styles.textStyle}>Print</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Share Bill via WhatsApp</Text>
            <TextInput
              style={styles.input}
              onChangeText={setPhoneNumber}
              value={phoneNumber}
              placeholder="Enter WhatsApp number"
              keyboardType="phone-pad"
              placeholderTextColor={'gray'}
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.button, styles.buttonCancel]}
                onPress={() => setShareModalVisible(false)}
              >
                <Text style={styles.textStyle}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.button, styles.buttonAdd]}
                onPress={sendWhatsAppMessage}
              >
                <Text style={styles.textStyle}>Send</Text>
              </TouchableOpacity>

            </View>
          </View>
        </View>
      </Modal>
      <Modal
        animationType="slide"
        transparent={true}
        visible={renameModalVisible}
        onRequestClose={() => setRenameModalVisible(false)}
      >
        <View style={styles.centeredView}>
          <View style={styles.modalView}>
            <Text style={styles.modalTitle}>Rename Table</Text>
            <TextInput
              style={styles.input}
              onChangeText={setNewRenameTableName}
              value={newRenameTableName}
              placeholder="Enter new table name"
              placeholderTextColor={'gray'}
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.button, styles.buttonCancel]}
                onPress={() => setRenameModalVisible(false)}
              >
                <Text style={styles.textStyle}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.button, styles.buttonAdd]}
                onPress={confirmRenameTable}
              >
                <Text style={styles.textStyle}>Rename</Text>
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
  tableItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    marginBottom: 8,
    borderRadius: 8,
  },
  tableInfo: {
    flex: 1,
  },
  tableName: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  tableStatus: {
    fontSize: 14,
    color: '#666',
  },
  deleteButton: {
    backgroundColor: '#ff4444',
    padding: 8,
    borderRadius: 4,
  },
  deleteButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  bottomButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 16,
  },
  addButton: {
    backgroundColor: '#4CAF50',
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
    flex: 1,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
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
    paddingHorizontal: 35,
    paddingVertical: 15,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  input: {
    height: 40,
    width: 200,
    borderColor: 'gray',
    borderWidth: 1,
    borderRadius: 5,
    paddingHorizontal: 10,
    marginBottom: 20,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  button: {
    borderRadius: 5,
    padding: 10,
    elevation: 2,
    minWidth: 80,
  },
  buttonCancel: {
    backgroundColor: '#ff4444',
  },
  buttonAdd: {
    backgroundColor: '#4CAF50',
  },
  textStyle: {
    color: 'white',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  buttonContainer: {
    flexDirection: 'row',
  },
  shareButton: {
    backgroundColor: '#4267B2',
    padding: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  renameButton: {
    backgroundColor: '#4267B2',
    justifyContent: 'center',
    alignItems: 'center',
    width: 100,
    height: '50%',
    borderRadius: 4,
    marginTop: 15
  },
  sectionHeader: {
    backgroundColor: '#f0f0f0',
    padding: 10,
    marginTop: 10,
    marginBottom: 5,
  },
  sectionHeaderText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
});