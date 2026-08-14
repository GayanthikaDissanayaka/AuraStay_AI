import React, { useEffect, useState } from "react";

import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import {
  doc,
  getDoc,
} from "firebase/firestore";

import {
  onAuthStateChanged,
} from "firebase/auth";

import { router } from "expo-router";

import {
  auth,
  db
} from "../firebase/firebase";


interface UserProfile {

  name?: string;
  email?: string;
  phone?: string;
  country?: string;
  profileImage?: string;

}



const ProfileScreen:React.FC=()=>{


const [user,setUser]=useState<UserProfile|null>(null);

const [loading,setLoading]=useState(true);

const [greeting,setGreeting]=useState("");





useEffect(()=>{


const unsubscribe =
onAuthStateChanged(
auth,
async(currentUser)=>{


if(currentUser){


const userRef =
doc(
db,
"users",
currentUser.uid
);



const snapshot =
await getDoc(userRef);



if(snapshot.exists()){


const data=snapshot.data();



setUser({

name:data.name || "Guest User",

email:data.email || currentUser.email || "",

phone:data.phone || "",

country:data.country || "",

profileImage:data.profileImage || ""

});


}

else{


setUser({

name:"Guest User",

email:currentUser.email || ""

});


}





const hour =
new Date().getHours();



if(hour < 12){

setGreeting("Good Morning");

}

else if(hour < 17){

setGreeting("Good Afternoon");

}

else{

setGreeting("Good Evening");

}



}



setLoading(false);



}

);



return unsubscribe;


},[]);








if(loading){


return(

<View style={styles.center}>

<ActivityIndicator
size="large"
color="#0F766E"
/>

</View>

)

}






return(


<View style={styles.container}>


<View style={styles.header}>


<Pressable

style={styles.backButton}

onPress={()=>router.back()}

>

<Text style={styles.back}>
←
</Text>

</Pressable>



<Text style={styles.headerTitle}>
Profile
</Text>


<View style={{width:45}}/>


</View>







<ScrollView

showsVerticalScrollIndicator={false}

contentContainerStyle={{
paddingBottom:120
}}

>



<View style={styles.profileCard}>


<View style={styles.imageBox}>


{
user?.profileImage ?


<Image

source={{
uri:user.profileImage
}}

style={styles.profileImage}

/>


:

<View style={styles.defaultImage}>

<Text style={styles.avatar}>
👤
</Text>

</View>

}



</View>






<Text style={styles.greeting}>

{greeting} 👋

</Text>





<Text style={styles.name}>

{user?.name}

</Text>




<Text style={styles.email}>

{user?.email}

</Text>




<View style={styles.badge}>


<Text style={styles.badgeText}>
⭐ AuraStay Guest
</Text>


</View>



</View>








<View style={styles.section}>


<Text style={styles.title}>
Personal Information
</Text>





<InfoCard

icon="👤"

label="Name"

value={user?.name}

/>




<InfoCard

icon="🌎"

label="Country"

value={user?.country || "Not Added"}

/>




<InfoCard

icon="📱"

label="Phone"

value={user?.phone || "Not Added"}

/>




<InfoCard

icon="✉️"

label="Email"

value={user?.email}

/>



</View>









<View style={styles.infoBox}>


<Text style={styles.infoTitle}>
✨ Personalized Experience
</Text>



<Text style={styles.infoText}>

Your profile helps AuraStay provide
personalized hotel and tourism
recommendations.

</Text>



</View>





</ScrollView>










{/* BOTTOM MENU */}


<View style={styles.bottomBar}>


<BottomItem

icon="🏠"

title="Home"

onPress={()=>router.replace("/home")}

/>




<BottomItem

icon="💬"

title="Chat"

onPress={()=>router.replace("/chat")}

/>




<BottomItem

icon="🍽️"

title="Menu"

onPress={()=>router.replace("/menu")}

/>




<BottomItem

icon="👤"

title="Profile"

active

/>



</View>





</View>


)

}









const InfoCard=({
icon,
label,
value
}:any)=>{


return(

<View style={styles.card}>


<View style={styles.cardIcon}>

<Text>
{icon}
</Text>

</View>



<View>

<Text style={styles.label}>
{label}
</Text>


<Text style={styles.value}>
{value}
</Text>


</View>


</View>

)

}










const BottomItem=({
icon,
title,
active,
onPress
}:any)=>{


return(

<Pressable

style={styles.bottomItem}

onPress={onPress}

>


<View

style={[
styles.navCircle,
active && styles.activeNav
]}

>

<Text style={styles.navEmoji}>
{icon}
</Text>

</View>



<Text

style={[
styles.navText,
active && styles.activeText
]}

>

{title}

</Text>


</Pressable>

)

}









const styles=StyleSheet.create({


container:{
flex:1,
backgroundColor:"#F1F5F9"
},



center:{
flex:1,
justifyContent:"center",
alignItems:"center"
},



header:{
height:80,
backgroundColor:"#fff",
flexDirection:"row",
alignItems:"center",
justifyContent:"space-between",
paddingHorizontal:20
},



backButton:{
width:45,
height:45,
borderRadius:15,
backgroundColor:"#DCFCE7",
justifyContent:"center",
alignItems:"center"
},



back:{
fontSize:30,
color:"#065F46"
},



headerTitle:{
fontSize:22,
fontWeight:"800"
},



profileCard:{
height:330,
backgroundColor:"#0F766E",
alignItems:"center",
justifyContent:"center",
borderBottomLeftRadius:40,
borderBottomRightRadius:40
},



imageBox:{
backgroundColor:"#fff",
padding:5,
borderRadius:70
},



profileImage:{
width:120,
height:120,
borderRadius:60
},



defaultImage:{
width:120,
height:120,
borderRadius:60,
backgroundColor:"#D1FAE5",
justifyContent:"center",
alignItems:"center"
},



avatar:{
fontSize:55
},



greeting:{
color:"#D1FAE5",
marginTop:15
},



name:{
fontSize:28,
fontWeight:"900",
color:"#fff"
},



email:{
color:"#ECFDF5"
},



badge:{
backgroundColor:"#fff",
paddingHorizontal:20,
paddingVertical:8,
borderRadius:20,
marginTop:15
},



badgeText:{
color:"#0F766E",
fontWeight:"700"
},



section:{
padding:20
},



title:{
fontSize:22,
fontWeight:"800",
marginBottom:15
},



card:{
height:75,
backgroundColor:"#fff",
borderRadius:18,
marginBottom:15,
flexDirection:"row",
alignItems:"center",
padding:15,
elevation:3
},



cardIcon:{
width:45,
height:45,
borderRadius:15,
backgroundColor:"#DCFCE7",
justifyContent:"center",
alignItems:"center",
marginRight:15
},



label:{
fontSize:13,
color:"#64748B"
},



value:{
fontSize:16,
fontWeight:"700"
},



infoBox:{
backgroundColor:"#ECFDF5",
margin:20,
padding:20,
borderRadius:20
},



infoTitle:{
fontSize:18,
fontWeight:"800",
color:"#065F46"
},



infoText:{
marginTop:8,
color:"#475569"
},



bottomBar:{
position:"absolute",
bottom:0,
width:"100%",
height:80,
backgroundColor:"#fff",
flexDirection:"row",
justifyContent:"space-around",
alignItems:"center",
borderTopLeftRadius:25,
borderTopRightRadius:25,
elevation:15
},



bottomItem:{
alignItems:"center"
},



navCircle:{
padding:8,
borderRadius:15
},



activeNav:{
backgroundColor:"#DCFCE7"
},



navEmoji:{
fontSize:24
},



navText:{
fontSize:12,
color:"#64748B"
},



activeText:{
color:"#0F766E",
fontWeight:"800"
}


});



export default ProfileScreen;