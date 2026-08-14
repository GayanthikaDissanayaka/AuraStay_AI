import React, { useEffect, useState } from "react";

import {
  ActivityIndicator,
  FlatList,
  Image,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { router } from "expo-router";

import {
  collection,
  onSnapshot,
} from "firebase/firestore";

import { db } from "../firebase/firebase";


interface FoodItem {

  id: string;

  name?: string;

  category?: string;

  description?: string;

  foodType?: string;

  allergens?: string[];

  spice?: string;

  prepTime?: string;

  price?: string | number;

  status?: string;

  image?: string;

}



export default function MenuScreen() {


  const [foods,setFoods] = useState<FoodItem[]>([]);

  const [loading,setLoading] = useState(true);




  useEffect(()=>{


    const unsubscribe = onSnapshot(

      collection(db,"menuItems"),

      (snapshot)=>{


        const data:FoodItem[] = snapshot.docs.map((doc)=>{


          const item = doc.data();


          return {

            id:doc.id,

            name:item.name || "Food Item",

            category:item.category || "",

            description:item.description || "",

            foodType:item.foodType || "",

            allergens:Array.isArray(item.allergens)
            ? item.allergens
            : [],

            spice:item.spice || "Normal",

            prepTime:item.prepTime || "N/A",

            price:item.price || 0,

            status:item.status || "",

            image:
            typeof item.image === "string"
            ? item.image
            : "",


          };


        });



        console.log("FOODS:",data);


        setFoods(data);

        setLoading(false);



      },


      (error)=>{


        console.log(
          "Firebase Error:",
          error
        );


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

    );

  }







  const renderFood = ({item}:{item:FoodItem})=>(


    <View style={styles.card}>



      {
        item.image &&
        item.image.startsWith("http")


        ?


        <Image

          source={{
            uri:item.image
          }}

          style={styles.image}

          resizeMode="cover"

        />


        :


        <View style={styles.placeholder}>

          <Text style={{fontSize:40}}>
            🍽️
          </Text>


        </View>

      }





      <View style={styles.info}>


        <Text style={styles.name}>

          {item.name}

        </Text>




        <Text style={styles.category}>

          {item.category}

          {
            item.foodType
            ? ` • ${item.foodType}`
            :""
          }

        </Text>





        <Text style={styles.description}>

          {item.description}

        </Text>





        <Text style={styles.extra}>

          🌶 Spice:
          {" "}
          {item.spice}

        </Text>





        <Text style={styles.extra}>

          ⏱ Preparation:
          {" "}
          {item.prepTime}

        </Text>





        {
          item.allergens &&
          item.allergens.length > 0 &&


          <Text style={styles.extra}>

            ⚠ Allergens:
            {" "}
            {item.allergens.join(", ")}

          </Text>

        }







        <Text style={styles.price}>

          Rs. {item.price}

        </Text>







        <TouchableOpacity

          activeOpacity={0.8}

          style={styles.orderButton}


          onPress={()=>{


            router.push({

              pathname:"/order",

              params:{

                foodId:item.id,

                foodName:item.name,

                price:String(item.price)

              }


            });


          }}


        >


          <Text style={styles.orderText}>

            🛒 Order Now

          </Text>


        </TouchableOpacity>





      </View>



    </View>


  );








  return(


    <SafeAreaView style={styles.container}>


      <View style={styles.header}>


        <TouchableOpacity

          style={styles.backButton}

          onPress={()=>router.push("/profile")}

        >

          <Text style={styles.backText}>
            ←
          </Text>


        </TouchableOpacity>





        <Text style={styles.title}>

          🍽 Our Menu

        </Text>


      </View>







      {
        foods.length === 0 ?


        <View style={styles.center}>


          <Text style={styles.emptyText}>

            No foods available

          </Text>


        </View>


        :


        <FlatList

          data={foods}

          keyExtractor={(item)=>item.id}

          renderItem={renderFood}

          showsVerticalScrollIndicator={false}

          contentContainerStyle={{

            padding:15,

            paddingBottom:120

          }}


        />


      }





    </SafeAreaView>


  );



}









const styles = StyleSheet.create({


container:{

flex:1,

backgroundColor:"#F4F7FB",

},



header:{

flexDirection:"row",

alignItems:"center",

paddingHorizontal:20,

paddingTop:15,

paddingBottom:10,

},



backButton:{

width:42,

height:42,

borderRadius:21,

backgroundColor:"#DFF7F2",

justifyContent:"center",

alignItems:"center",

marginRight:15,

},



backText:{

fontSize:28,

fontWeight:"bold",

color:"#0F766E",

},



title:{

fontSize:28,

fontWeight:"bold",

color:"#0F172A",

},



center:{

flex:1,

justifyContent:"center",

alignItems:"center",

},



emptyText:{

fontSize:16,

color:"#64748B",

},



card:{

backgroundColor:"#FFFFFF",

borderRadius:18,

marginBottom:20,

overflow:"hidden",

elevation:5,

},



image:{

width:"100%",

height:200,

},



placeholder:{

height:200,

justifyContent:"center",

alignItems:"center",

backgroundColor:"#E5E7EB",

},



info:{

padding:18,

paddingBottom:25,

},



name:{

fontSize:22,

fontWeight:"700",

color:"#111827",

},



category:{

marginTop:5,

color:"#0F766E",

fontWeight:"600",

},



description:{

marginTop:8,

fontSize:14,

color:"#475569",

lineHeight:22,

},



extra:{

marginTop:6,

fontSize:13,

color:"#64748B",

},



price:{

marginTop:12,

fontSize:22,

fontWeight:"bold",

color:"#DC2626",

},



orderButton:{

marginTop:20,

height:50,

width:"100%",

backgroundColor:"#0F766E",

borderRadius:15,

justifyContent:"center",

alignItems:"center",

},



orderText:{

color:"#FFFFFF",

fontSize:17,

fontWeight:"700",

},


});