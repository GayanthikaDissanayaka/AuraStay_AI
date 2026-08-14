import React, { useEffect, useState } from "react";

import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View
} from "react-native";

import { router } from "expo-router";

import {
  doc,
  getDoc
} from "firebase/firestore";

import {
  auth,
  db
} from "../firebase/firebase";





interface Message{

id:string;

text:string;

sender:"user"|"bot";

}




const ChatScreen:React.FC=()=>{


const [username,setUsername]=useState("Guest");

const [greeting,setGreeting]=useState("");

const [showOptions,setShowOptions]=useState(false);

const [assistant,setAssistant]=useState<
"tour"|"hotel"|null
>(null);



const [messages,setMessages]=useState<Message[]>([]);


const [input,setInput]=useState("");






// LOAD FIREBASE USER

useEffect(()=>{


loadUser();


},[]);






const loadUser=async()=>{


const currentUser=auth.currentUser;



if(currentUser){


const ref=doc(
db,
"users",
currentUser.uid
);



const snap=await getDoc(ref);



let name="Guest";



if(snap.exists()){


const data=snap.data();

name=data.name || "Guest";


}



setUsername(name);


const hour=new Date().getHours();


let time="Good morning";


if(hour>=12 && hour<17){

time="Good afternoon";

}


else if(hour>=17){

time="Good evening";

}



setGreeting(
`${time} ${name} 👋`
);



}


};









const openAssistant=(type:"tour"|"hotel")=>{


setAssistant(type);

setShowOptions(false);



if(type==="tour"){


setMessages([

{

id:"1",

text:
`Hello ${username} 👋

I am your AI Tour Guide.

I can recommend attractions,
restaurants and activities in Sri Lanka.`,

sender:"bot"

}

]);


}



else{


setMessages([

{

id:"1",

text:
`Hello ${username} 👋

I am your Hotel Assistant.

I can help with booking,
room service, restaurants
and hotel facilities.`,

sender:"bot"

}

]);


}



};









const sendMessage=async()=>{


if(!input.trim()) return;



const userMessage:Message={


id:Date.now().toString(),

text:input,

sender:"user"


};



setMessages(prev=>[
...prev,
userMessage
]);




let reply="";




// HOTEL CHATBOT

if(assistant==="hotel"){


const msg=input.toLowerCase();



if(msg.includes("booking")){


reply=
"I can help you with room booking. Please select your preferred hotel.";


}


else if(msg.includes("restaurant")){


reply=
"Our restaurant serves breakfast 7AM-10AM, lunch 12PM-3PM and dinner 7PM-11PM 🍽️";


}


else if(msg.includes("room service")){


reply=
"Room service is available 24/7. You can order food from the hotel menu.";


}


else if(msg.includes("checkout")){


reply=
"Checkout time is 11 AM. You can request late checkout from services.";


}


else{


reply=
"I can help with bookings, restaurant, amenities and room service.";


}



}







// TOUR GUIDE ML API

else{


try{


const response=
await fetch(
"http://10.0.2.2:5000/chat",
{

method:"POST",

headers:{
"Content-Type":"application/json"
},


body:JSON.stringify({

message:input,

user:{
name:username
}

})


}

);



const data=await response.json();


reply=data.response;


}

catch{


reply=
"I cannot connect to AI recommendation service right now. Please try again.";


}


}






setMessages(prev=>[

...prev,

{

id:
(Date.now()+1).toString(),

text:reply,

sender:"bot"

}

]);



setInput("");



};









return(


<View style={styles.container}>


{/* HEADER */}


<View style={styles.header}>


<Pressable

style={styles.backButton}

onPress={()=>router.back()}

>


<Text style={styles.back}>
←
</Text>


</Pressable>



<Text style={styles.title}>
Chat
</Text>



<View style={{width:40}}/>


</View>









{
!assistant &&

<View style={styles.center}>


<Text style={styles.icon}>
💬
</Text>


<Text style={styles.mainTitle}>
AuraStay AI Assistant
</Text>



<Text style={styles.greeting}>
{greeting}
</Text>




<Pressable

style={styles.start}

onPress={()=>setShowOptions(true)}

>


<Text style={styles.startText}>
Start Conversation
</Text>


</Pressable>





{
showOptions &&

<View style={styles.options}>


<Pressable

style={styles.card}

onPress={()=>openAssistant("tour")}

>


<Text style={styles.cardIcon}>
🌍
</Text>


<View>

<Text style={styles.cardTitle}>
AI Tour Guide
</Text>


<Text>
Places, activities and recommendations
</Text>


</View>


</Pressable>





<Pressable

style={styles.card}

onPress={()=>openAssistant("hotel")}

>


<Text style={styles.cardIcon}>
🏨
</Text>


<View>

<Text style={styles.cardTitle}>
Hotel Assistant
</Text>


<Text>
Booking and hotel services
</Text>


</View>


</Pressable>


</View>

}


</View>


}









{
assistant &&


<KeyboardAvoidingView

style={{flex:1}}

behavior={
Platform.OS==="ios"
?"padding"
:undefined
}

>


<FlatList

data={messages}

keyExtractor={
item=>item.id
}

renderItem={({item})=>(


<View

style={[

styles.message,

item.sender==="user"
?
styles.user
:
styles.bot

]}

>


<Text>

{item.text}

</Text>


</View>


)}

/>





<View style={styles.inputBox}>


<TextInput

style={styles.input}

value={input}

onChangeText={setInput}

placeholder="Type message..."

/>




<Pressable

style={styles.send}

onPress={sendMessage}

>


<Text style={{color:"white"}}>
Send
</Text>


</Pressable>


</View>


</KeyboardAvoidingView>


}









{/* BOTTOM NAV */}


<View style={styles.bottom}>


<Text onPress={()=>router.push("/home")}>
🏠
</Text>


<Text>
💬
</Text>


<Text onPress={()=>router.push("/menu")}>
🍽️
</Text>


<Text onPress={()=>router.push("/profile")}>
👤
</Text>


</View>





</View>


);

};









const styles=StyleSheet.create({


container:{
flex:1,
backgroundColor:"#F1F5F9"
},



header:{
height:80,
backgroundColor:"white",
flexDirection:"row",
justifyContent:"space-between",
alignItems:"center",
paddingHorizontal:20
},



backButton:{
backgroundColor:"#DCFCE7",
padding:10,
borderRadius:15
},


back:{
fontSize:25,
color:"#065F46"
},



title:{
fontSize:22,
fontWeight:"800"
},



center:{
flex:1,
justifyContent:"center",
alignItems:"center",
padding:20
},



icon:{
fontSize:70
},



mainTitle:{
fontSize:26,
fontWeight:"800",
marginTop:20
},



greeting:{
marginTop:10,
color:"#64748B",
fontSize:16,
textAlign:"center"
},



start:{
backgroundColor:"#0F766E",
padding:15,
paddingHorizontal:40,
borderRadius:30,
marginTop:30
},



startText:{
color:"white",
fontWeight:"700"
},



options:{
width:"100%",
marginTop:25
},



card:{
backgroundColor:"white",
padding:20,
borderRadius:20,
marginBottom:15,
flexDirection:"row",
alignItems:"center",
elevation:5
},



cardIcon:{
fontSize:40,
marginRight:15
},



cardTitle:{
fontSize:18,
fontWeight:"700"
},



message:{
padding:15,
margin:10,
borderRadius:15,
maxWidth:"80%"
},



user:{
backgroundColor:"#DCFCE7",
alignSelf:"flex-end"
},



bot:{
backgroundColor:"white",
alignSelf:"flex-start"
},



inputBox:{
flexDirection:"row",
padding:10,
backgroundColor:"white"
},



input:{
flex:1,
borderWidth:1,
borderRadius:20,
paddingHorizontal:15
},



send:{
backgroundColor:"#0F766E",
padding:15,
borderRadius:20
},



bottom:{
height:70,
backgroundColor:"white",
flexDirection:"row",
justifyContent:"space-around",
alignItems:"center"
}



});



export default ChatScreen;