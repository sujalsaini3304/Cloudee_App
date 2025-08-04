// import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Index from '../screens';
import Home from '../screens/home';
import Login from '../screens/login';
import Forget_Password from '../screens/forget_password';
import Forget_Email_Verify from '../screens/forget_email_verify';
import Password_Reset from '../screens/password_reset';
import Signup from '../screens/signup';
import EmailVerification from '../screens/email_verify';
import AccountInfo from '../screens/account_info';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  return (
    // <NavigationContainer>
    <Stack.Navigator initialRouteName="index">
      <Stack.Screen
        name="index"
        component={Index}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="home"
        component={Home}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="login"
        component={Login}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="forget_password"
        component={Forget_Password}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="forget_email_verify"
        component={Forget_Email_Verify}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="password_reset"
        component={Password_Reset}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="signup"
        component={Signup}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="email_verify"
        component={EmailVerification}
        options={{ headerShown: false }}
      />
       <Stack.Screen
        name="account_info"
        component={AccountInfo}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
    // </NavigationContainer>
  );
}
