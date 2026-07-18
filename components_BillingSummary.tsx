import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Modal, TextInput, Alert, Linking } from 'react-native';
import { useAppContext } from './components_AppContext';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from './App';
import { OrderItem } from './components_menuData';
// import RNPrint from 'react-native-print';
import RNHTMLtoPDF from 'react-native-html-to-pdf';
import Share from 'react-native-share'; // Optional, for sharing the PDF

type BillingSummaryProps = {
  route: RouteProp<RootStackParamList, 'BillingSummary'>;
};

export function BillingSummary({ route }: BillingSummaryProps) {
  const { tableId } = route.params;
  const { tables } = useAppContext();
  const table = tables.find(t => t.id === tableId);
  const orderItems = table ? table.order : [];

  const [shareModalVisible, setShareModalVisible] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState(table?.phone || '');

  const calculateTotal = () => {
    return orderItems.reduce((total, item) => total + item.price * item.quantity, 0);
  };

  const renderBillItem = ({ item }: { item: OrderItem }) => (
    <View style={styles.billItem}>
      <Text style={styles.billItemName}>{item.name}</Text>
      <Text style={styles.billItemQuantity}>x{item.quantity}</Text>
      <Text style={styles.billItemPrice}>₹{item.price * item.quantity}</Text>
    </View>
  );

  // const handlePrintBill = async() => {
  //   if (!table) return;

  //   let total = calculateTotal();
  //   const qrCodeBase64 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAcIAAAHCAQAAAABUY/ToAAADk0lEQVR4nO2cXYrjOhBGT10L+lGGXkAvxd7ZpZd0d2AvJQsYsB8DMnUfJPknyTAwJHQSvnpoOrYOskGUquory5y/s/GfvwRBpEiRIkWKFCny+UgrFmA0M7MWzCxgPYvlIf1cR/U//LQin4vE3d3p3N19atx9AroJICZ8iO50E5S76+Dhtd5T5OPJufgX66OXVK2bwPo5ADGR75qF+80p8j3IcHVl/kzODD62v3Dmz/zfHecU+ebk2C7FI/17Clgfz0Z3+nAfHjenyJcmqx+KDswAccLGrxScuUkwf7p1/y3mAPuC5Gu9p8iHk2s2RncK0J0+3HrA+ny/cetZclp2rzlFvgmZ/dBB8CjJvEPCx7bJ1/xi1Iu9p8jHkTW3nwAoub27J2qW37gPsf7MQ5Tbi9ybr0bn7hAT9Y/nSNp9ajz/XItEWkMiVytLYmLvaYboXsqLeXElSmURUI1R5NGKVzmuHGh828aKg0J1apE3bVtDlJWzXqubF1TBg25qtIZEXtjBD5XQObubbPFwd1BMLfLKLvOyYY2ksx+q0VJ1UEnxkMib5Ng2NSWbzYrwOgcYcwMI2QUxts/wtCKfitz3fgwHP1T7QWBXH1I8JPLKSp16NKBzgDmkfI35M1k3pJCljyypcTb/uacV+dRk4/5tZrkWBGB9PJt/24dT9I/FGNtVQ3vR9xR5dzL7ISNOWOdg3bAEuqnN6pgRJyCmddyPPq3IZyS5yrwmyNH1rjq91h0B5WUiL6zUgmKRyraMfief7dqrVR8SeWUXelmuAAElBysKR6oKPsgPibxJ5lg5Jszs4yDeszWiQfFX95lT5JuQNVYGYG5zEz4Ann+ymI/t5DAvBoSk3F7k0Wo8lNZtrLls9tj3D3lC8ZDIo216WV0v1NB5aqpuz9ZdhOIhkb8lczzU17TeeoDxq4TT1q/R9R3nFPkG5PFb6e1yU/sY10a07Yb2MpEH86NtPYvl7sROac1LSmtI5DW5nfvhQ/7A/mw5jx/bxv37K5FbQWDRuR8iL+ywl5WU7LB5sVM9av4mPyRyZ1teVrasae2s3ull+3hIeZnIP5GL+RDP5sMcKP0gm8wxPWZOkS9MXp0dM3451p0C1g1OPsKB+Ct450twOOt7e5G3yVhr0gNk+aweFrOY+ylg/Rywfm0AedH3FHl/8vAd0C4KSqugf/G9PapTizya+Z/H3DSdcS5SpEiRIkWKfBPyf1xROKMMf3n8AAAAAElFTkSuQmCC';

  //   const htmlContent = `
  //     <html>
  //       <head>
  //         <style>
  //           body { font-family: Arial, sans-serif; }
  //           .bill-header { font-size: 30px; font-weight: normal; text-align: center; }
  //           .bill-table { width: 100%; border-collapse: collapse; margin-top: 20px; }
  //           .bill-table th, .bill-table td { padding: 8px 12px; border: 1px solid #ddd; text-align: left; font-size: 40px; }
  //           .bill-total { font-size: 40px; font-weight: normal; text-align: right; margin-top: 10px; }
  //           .qr-code { text-align: center; }
  //         </style>
  //       </head>
  //       <body>
  //         <div class="bill-header" style="font-family: 'Arial', sans-serif; font-size: 40px;">
  //           Hotel Kashyapi: Bill ${table.name}
  //         </div>
  //         <table class="bill-table">
  //           <thead>
  //             <tr>
  //               <th>Item Name</th>
  //               <th>Qty</th>
  //               <th>Price</th>
  //             </tr>
  //           </thead>
  //           <tbody>
  //             ${orderItems.map(item => `
  //               <tr>
  //                 <td>${item.englishName}</td>
  //                 <td>${item.quantity}</td>
  //                 <td>₹${item.price * item.quantity}</td>
  //               </tr>
  //             `).join('')}
  //           </tbody>
  //         </table>
  //         <div class="bill-total">Total: ₹${total}</div>
  //         <div class="qr-code">
  //           <h2 style="font-size: 40px;">Pay Online: 9767234079 OR<br>Use Scanner to Pay</h2>
  //           <img src="${qrCodeBase64}" alt="PhonePe QR Code" width="650" height="650" />
  //         </div>
  //       </body>
  //     </html>
  //   `;

  //   await RNPrint.print({ html: htmlContent })
  //     .then(() => console.log('Printing complete'))
  //     .catch(error => console.error('Printing failed', error));
  // };


const handleGeneratePdf = async () => {
  if (!table) return;

  const total = calculateTotal();
  const qrCodeBase64 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAcIAAAHCAQAAAABUY/ToAAADk0lEQVR4nO2cXYrjOhBGT10L+lGGXkAvxd7ZpZd0d2AvJQsYsB8DMnUfJPknyTAwJHQSvnpoOrYOskGUquory5y/s/GfvwRBpEiRIkWKFCny+UgrFmA0M7MWzCxgPYvlIf1cR/U//LQin4vE3d3p3N19atx9AroJICZ8iO50E5S76+Dhtd5T5OPJufgX66OXVK2bwPo5ADGR75qF+80p8j3IcHVl/kzODD62v3Dmz/zfHecU+ebk2C7FI/17Clgfz0Z3+nAfHjenyJcmqx+KDswAccLGrxScuUkwf7p1/y3mAPuC5Gu9p8iHk2s2RncK0J0+3HrA+ny/cetZclp2rzlFvgmZ/dBB8CjJvEPCx7bJ1/xi1Iu9p8jHkTW3nwAoub27J2qW37gPsf7MQ5Tbi9ybr0bn7hAT9Y/nSNp9ajz/XItEWkMiVytLYmLvaYboXsqLeXElSmURUI1R5NGKVzmuHGh828aKg0J1apE3bVtDlJWzXqubF1TBg25qtIZEXtjBD5XQObubbPFwd1BMLfLKLvOyYY2ksx+q0VJ1UEnxkMib5Ng2NSWbzYrwOgcYcwMI2QUxts/wtCKfitz3fgwHP1T7QWBXH1I8JPLKSp16NKBzgDmkfI35M1k3pJCljyypcTb/uacV+dRk4/5tZrkWBGB9PJt/24dT9I/FGNtVQ3vR9xR5dzL7ISNOWOdg3bAEuqnN6pgRJyCmddyPPq3IZyS5yrwmyNH1rjq91h0B5WUiL6zUgmKRyraMfief7dqrVR8SeWUXelmuAAElBysKR6oKPsgPibxJ5lg5Jszs4yDeszWiQfFX95lT5JuQNVYGYG5zEz4Ann+ymI/t5DAvBoSk3F7k0Wo8lNZtrLls9tj3D3lC8ZDIo216WV0v1NB5aqpuz9ZdhOIhkb8lczzU17TeeoDxq4TT1q/R9R3nFPkG5PFb6e1yU/sY10a07Yb2MpEH86NtPYvl7sROac1LSmtI5DW5nfvhQ/7A/mw5jx/bxv37K5FbQWDRuR8iL+ywl5WU7LB5sVM9av4mPyRyZ1teVrasae2s3ull+3hIeZnIP5GL+RDP5sMcKP0gm8wxPWZOkS9MXp0dM3451p0C1g1OPsKB+Ct450twOOt7e5G3yVhr0gNk+aweFrOY+ylg/Rywfm0AedH3FHl/8vAd0C4KSqugf/G9PapTizya+Z/H3DSdcS5SpEiRIkWKfBPyf1xROKMMf3n8AAAAAElFTkSuQmCC';

  const htmlContent = `
    <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; }
          .bill-header { font-size: 30px; font-weight: bold; text-align: center; }
          .bill-table th, .bill-table td { padding: 16px 24px; border: 1px solid #ddd; text-align: left; font-size: 36px; }
          .bill-total { font-size: 40px; font-weight: bold; text-align: right; margin-top: 20px; }
          .qr-code { text-align: center; margin-top: 30px; }
          .qr-code h2 { font-size: 44px; margin-bottom: 20px; }
        </style>
      </head>
      <body>
         <div class="bill-header" style="font-family: 'Arial', sans-serif; font-size: 40px;">
             Hotel Kashyapi: ${table.name}
           </div>
        <table class="bill-table">
          <thead>
            <tr>
              <th>Item Name</th>
              <th>Qty</th>
              <th>Price</th>
            </tr>
          </thead>
          <tbody>
            ${orderItems.map(item => `
              <tr>
                <td>${item.englishName}</td>
                <td>${item.quantity}</td>
                <td>₹${item.price * item.quantity}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
        <div class="bill-total">Total: ₹${total}</div>
        <div class="qr-code">
          <h2 style="font-size: 40px;">Pay Online: 9767234079 OR<br>Use Scanner to Pay</h3>
          <img src="${qrCodeBase64}" alt="QR Code" width="650" height="650" />
        </div>
      </body>
    </html>
  `;

  try {
    // Generate PDF
    const pdf = await RNHTMLtoPDF.convert({
      html: htmlContent,
      fileName: 'bill',
      base64: false,
    });

    console.log('PDF generated', pdf.filePath);

    // Optionally share the PDF
    await Share.open({
      url: `file://${pdf.filePath}`,
      type: 'application/pdf',
    });
  } catch (error) {
    console.error('Failed to generate PDF', error);
  }
};
 
  
  const handleShareBill = () => {
    setShareModalVisible(true);
  };

  const sendWhatsAppMessage = async () => {
    if (!table) return;

    let message = `Welcome to Hotel Kashyapi:- Bill for ${table.name}:\n\n`;
    let total = calculateTotal();

    orderItems.forEach(item => {
      const itemTotal = item.price * item.quantity;
      message += `${item.englishName} x${item.quantity}: ₹${itemTotal}\n`;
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
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{table?.name}</Text>
      <FlatList
        data={orderItems}
        renderItem={renderBillItem}
        keyExtractor={(item) => item.name}
      />
      <View style={styles.totalContainer}>
        <Text style={styles.totalText}>Total:</Text>
        <View style={styles.totalActions}>
          <Text style={styles.totalAmount}>₹{calculateTotal()}</Text>
          
          <TouchableOpacity style={styles.actionButton} onPress={handleShareBill}>
            <Text style={styles.buttonText}>Share </Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionPrintButton} onPress={handleGeneratePdf}>
            <Text style={styles.buttonText}>Print </Text>
          </TouchableOpacity>
          
        </View>
      </View>

      <Modal
        animationType="slide"
        transparent={true}
        visible={shareModalVisible}
        onRequestClose={() => setShareModalVisible(false)}
      >
        <View style={styles.centeredView}>
          <View style={styles.modalView}>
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
  billItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
  },
  billItemName: {
    fontSize: 16,
    flex: 1,
  },
  billItemQuantity: {
    fontSize: 16,
    marginHorizontal: 8,
  },
  billItemPrice: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  totalContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 16,
    paddingVertical: 16,

    borderTopWidth: 2,
    borderTopColor: '#000',
  },
  totalText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  totalActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  totalAmount: {
    fontSize: 18,
    fontWeight: 'bold',
    marginRight: 16,
  },
  actionButton: {
    backgroundColor: '#4267B2',
    padding: 8,
    borderRadius: 4,
    marginLeft: 8,
  },
  actionPrintButton: {
    backgroundColor: 'green',
    padding: 8,
    borderRadius: 4,
    marginLeft: 8,
  },
  buttonText: {
    color: '#fff',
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
    padding: 35,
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
});