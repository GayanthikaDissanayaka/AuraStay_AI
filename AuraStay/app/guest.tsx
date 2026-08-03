import { router } from "expo-router";
import { useState } from "react";

import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";


export default function Guest() {

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);



  const handleLogin = () => {

    if (!email || !password) {

      Alert.alert(
        "Error",
        "Please enter email and password"
      );

      return;
    }


    router.replace("/home");

  };




  const handleGoogleLogin = () => {

    Alert.alert(
      "Google Login",
      "Coming soon!"
    );

  };





  const handleSignUp = () => {

    router.push("/signup");

  };





  return (

    <KeyboardAvoidingView

      style={styles.container}

      behavior={
        Platform.OS === "ios"
          ? "padding"
          : "height"
      }

    >


      <ScrollView

        contentContainerStyle={styles.scrollContent}

      >



        {/* Back Button */}

        <TouchableOpacity

          style={styles.backButton}

          onPress={() => router.back()}

        >

          <Text style={styles.backButtonText}>
            ← Back
          </Text>


        </TouchableOpacity>






        {/* Header */}


        <View style={styles.header}>


          <Text style={styles.logoIcon}>
            🏨
          </Text>



          <Text style={styles.title}>
            AuraStay AI
          </Text>



          <Text style={styles.subtitle}>
            Welcome back, Guest
          </Text>


        </View>







        {/* Login Card */}


        <View style={styles.form}>





          {/* Email */}


          <View style={styles.inputGroup}>


            <Text style={styles.label}>
              Email / Phone
            </Text>



            <View style={styles.inputContainer}>


              <Text style={styles.icon}>
                📧
              </Text>



              <TextInput

                style={styles.input}

                placeholder="Enter your email or phone"

                placeholderTextColor="#999"

                value={email}

                onChangeText={setEmail}

                keyboardType="email-address"

                autoCapitalize="none"

              />



              {
                email.length > 0 &&
                <Text style={styles.check}>
                  ✓
                </Text>
              }



            </View>


          </View>









          {/* Password */}



          <View style={styles.inputGroup}>


            <Text style={styles.label}>
              Password
            </Text>




            <View style={styles.inputContainer}>


              <Text style={styles.icon}>
                🔒
              </Text>



              <TextInput

                style={styles.input}

                placeholder="Enter your password"

                placeholderTextColor="#999"

                value={password}

                onChangeText={setPassword}

                secureTextEntry={!showPassword}

              />





              <TouchableOpacity

                onPress={() =>
                  setShowPassword(!showPassword)
                }

              >

                <Text style={styles.eye}>
                  {showPassword ? "👁" : "👁"}
                </Text>


              </TouchableOpacity>




            </View>



          </View>









          {/* Login Button */}


          <TouchableOpacity

            style={styles.loginButton}

            onPress={handleLogin}

          >

            <Text style={styles.loginText}>
              Login →
            </Text>


          </TouchableOpacity>









          {/* Divider */}



          <View style={styles.dividerContainer}>


            <View style={styles.line}/>



            <Text style={styles.orText}>
              Or Login With
            </Text>




            <View style={styles.line}/>


          </View>









          {/* Google Button */}



          <TouchableOpacity

            style={styles.googleButton}

            onPress={handleGoogleLogin}

          >


            <Text style={styles.googleIcon}>
              G
            </Text>



            <Text style={styles.googleText}>
              Continue with Google
            </Text>


          </TouchableOpacity>









          {/* Signup */}



          <View style={styles.signupContainer}>


            <Text style={styles.signupText}>
              Don't have an account?
            </Text>



            <TouchableOpacity

              onPress={handleSignUp}

            >

              <Text style={styles.signupLink}>
                {" "}Sign Up
              </Text>


            </TouchableOpacity>


          </View>




        </View>





      </ScrollView>


    </KeyboardAvoidingView>


  );

}









const styles = StyleSheet.create({



  container:{

    flex:1,

    backgroundColor:"#f5f7fa",

  },





  scrollContent:{

    flexGrow:1,

    padding:20,

  },





  backButton:{

    marginTop:10,

    marginBottom:20,

  },





  backButtonText:{

    color:"#667eea",

    fontSize:16,

  },







  header:{

    alignItems:"center",

    marginBottom:40,

  },






  logoIcon:{

    fontSize:60,

  },







  title:{

    fontSize:28,

    fontWeight:"bold",

    color:"#1e3c72",

    marginTop:10,

  },






  subtitle:{

    color:"#666",

    marginTop:8,

  },









  form:{

    backgroundColor:"#fff",

    borderRadius:20,

    padding:24,

    elevation:5,

  },







  inputGroup:{

    marginBottom:20,

  },






  label:{

    fontSize:14,

    fontWeight:"600",

    color:"#333",

    marginBottom:8,

  },







  inputContainer:{

    flexDirection:"row",

    alignItems:"center",

    borderWidth:1,

    borderColor:"#ddd",

    borderRadius:12,

    paddingHorizontal:12,

  },







  icon:{

    marginRight:10,

    fontSize:18,

  },







  input:{

    flex:1,

    paddingVertical:14,

    fontSize:14,

  },







  check:{

    color:"green",

    fontSize:18,

  },







  eye:{

    fontSize:18,

    padding:5,

  },








  loginButton:{

    backgroundColor:"#667eea",

    paddingVertical:14,

    borderRadius:12,

    alignItems:"center",

    marginTop:10,

  },
  
  loginText:{

    color:"#fff",

    fontSize:16,

    fontWeight:"600",

  },

  dividerContainer:{

    flexDirection:"row",

    alignItems:"center",

    marginVertical:20,

  },







  line:{

    flex:1,

    height:1,

    backgroundColor:"#ddd",

  },






  orText:{

    marginHorizontal:10,

    color:"#666",

    fontSize:12,

  },







  googleButton:{

    flexDirection:"row",

    justifyContent:"center",

    alignItems:"center",

    borderWidth:1,

    borderColor:"#ddd",

    borderRadius:12,

    paddingVertical:12,

  },







  googleIcon:{

    color:"#db4437",

    fontSize:18,

    fontWeight:"bold",

    marginRight:12,

  },







  googleText:{

    fontSize:14,

    color:"#333",

  },







  signupContainer:{

    flexDirection:"row",

    justifyContent:"center",

    marginTop:20,

  },







  signupText:{

    color:"#666",

  },







  signupLink:{

    color:"#667eea",

    fontWeight:"600",

  },



});