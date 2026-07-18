import React from 'react';
import { Button, View, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Mailer from 'react-native-mail';

const SendBillingViaEmail = ({ handleMailCallBack }) => {
  const fetchDataFromAsyncStorage = async () => {
    try {
      const data = await AsyncStorage.getItem('tables');
      console.log('sp here is data ', data);
      return JSON.parse(data); // Assuming the data is stored as JSON string
    } catch (error) {
      console.error('Error fetching data from AsyncStorage:', error);
      return null;
    }
  };

  const convertToHtmlTable = (data) => {
    let grandTotal = 0;
    const currentDate = new Date().toLocaleString(); // Get current date and time
  
    let html = `
      <h2>Order Summary</h2>
      <p>${currentDate}</p>
      <table border="1" cellpadding="5" cellspacing="0" style="border-collapse: collapse; width: 100%;">
        <thead>
          <tr style="background-color: #f2f2f2;">
            <th style="width: 20%;">Name</th>
            <th style="width: 60%;">Order Details</th>
            <th style="width: 20%;">Total Bill</th>
          </tr>
        </thead>
        <tbody>
    `;
  
    data.forEach((item) => {
      let billTotal = 0;
      const orderDetails = item.order.map((orderItem) => {
        const itemTotal = orderItem.price * orderItem.quantity;
        billTotal += itemTotal;
        return `${orderItem.name} (${orderItem.englishName}) - ₹${orderItem.price} x ${orderItem.quantity} = ₹${itemTotal}`;
      }).join('<br>');
  
      grandTotal += billTotal;
  
      html += `
        <tr>
          <td style="vertical-align: top;">${item.name}</td>
          <td>${orderDetails}</td>
          <td style="vertical-align: top;">₹${billTotal.toFixed(2)}</td>
        </tr>
        <tr>
          <td colspan="3" style="border-bottom: 2px solid #000;"></td>
        </tr>
      `;
    });
  
    html += `
        <tr style="font-weight: bold; background-color: #e6e6e6;">
          <td colspan="2" style="text-align: right;">Grand Total: </td>
          <td>₹${grandTotal.toFixed(2)}</td>
        </tr>
      </tbody>
    </table>`;
  
    return html;
  };
  

  const sendEmail = (htmlContent) => {
    Mailer.mail(
      {
        subject: 'Your Order Summary',
        recipients: ['patilamol142142@gmail.com'],
        bccRecipients: ['patilsharad013@gmail.com'],
        body: htmlContent,
        isHTML: true,
      },
      (error, event) => {
        if (error) {
          Alert.alert('Error', 'Could not send mail. Please try again.');
        } else {
          if(event !== 'cancelled'){
            Alert.alert('Success', 'Email sent successfully!');
          }
          
        }
      }
    );
  };

  const handleSendEmail = async () => {
    handleMailCallBack(true);
    const data = await fetchDataFromAsyncStorage();
    if (data) {
      const htmlTable = convertToHtmlTable(data);
      sendEmail(htmlTable); // Send email with the HTML content
    } else {
      Alert.alert('Error', 'No data available to send.');
    }
  };

  return (
    <View>
      <Button title="Send Order Summary" onPress={handleSendEmail} />
    </View>
  );
};

export default SendBillingViaEmail;