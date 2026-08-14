import React from "react";
import {
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

import { router, useLocalSearchParams } from "expo-router";


export default function OrderScreen() {


  const params = useLocalSearchParams();


  return (

    <View style={styles.container}>


      <TouchableOpacity
        style={styles.backButton}
        onPress={() => router.back()}
      >

        <Text style={styles.backText}>
          ←
        </Text>

      </TouchableOpacity>



      <Text style={styles.title}>
        🛒 Order Food
      </Text>



      <Text style={styles.food}>
        {params.foodName}
      </Text>



      <Text style={styles.price}>
        Price: Rs. {params.price}
      </Text>



      <TouchableOpacity
        style={styles.confirmButton}
      >

        <Text style={styles.confirmText}>
          Confirm Order
        </Text>

      </TouchableOpacity>



    </View>

  );

}



const styles = StyleSheet.create({

container:{
  flex:1,
  backgroundColor:"#F4F7FB",
  padding:20,
},


backButton:{
  width:42,
  height:42,
  borderRadius:21,
  backgroundColor:"#DFF7F2",
  justifyContent:"center",
  alignItems:"center",
},


backText:{
  fontSize:28,
  color:"#0F766E",
},


title:{
  marginTop:30,
  fontSize:28,
  fontWeight:"bold",
  color:"#0F172A",
},


food:{
  marginTop:30,
  fontSize:22,
  fontWeight:"700",
},


price:{
  marginTop:15,
  fontSize:18,
},


confirmButton:{
  marginTop:40,
  backgroundColor:"#0F766E",
  padding:15,
  borderRadius:12,
  alignItems:"center",
},


confirmText:{
  color:"#fff",
  fontSize:17,
  fontWeight:"700",
},


});