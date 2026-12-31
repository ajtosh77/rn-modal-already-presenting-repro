/**
 * Reproducer: an iOS <Modal> that is dismissed by something else never calls
 * `onDismiss`, so the app still has `visible={true}` for a Modal that is gone.
 *
 * The <Modal> below is rendered at the root of the app, next to the navigator,
 * and is showing. A native-stack `presentation: 'modal'` screen then opens.
 * react-native-screens dismisses the Modal's view controller to present its
 * own. The Modal disappears, but React Native doesn't notice: `onDismiss`
 * isn't called and `visible` stays `true`.
 *
 *   1. "Show the Modal".
 *   2. In the Modal, "Open native-stack modal". The Modal disappears.
 *   3. "Go back". The status reads "Modal visible: true, onDismiss fired:
 *      false", and "Show the Modal" does nothing, because `visible` is already
 *      true.
 */

import React, {createContext, useContext, useState} from 'react';
import {Button, Modal, StyleSheet, Text, View} from 'react-native';
import {
  NavigationContainer,
  createNavigationContainerRef,
} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {SafeAreaProvider} from 'react-native-safe-area-context';

type Routes = {Home: undefined; Sheet: undefined};
const Stack = createNativeStackNavigator<Routes>();
const navigationRef = createNavigationContainerRef<Routes>();

type DialogState = {visible: boolean; dismissed: boolean; show: () => void};
const DialogContext = createContext<DialogState | null>(null);

function Status() {
  const {visible, dismissed} = useContext(DialogContext)!;
  return (
    <Text style={styles.status}>
      {`Modal visible: ${visible}\nonDismiss fired: ${dismissed}`}
    </Text>
  );
}

function HomeScreen() {
  const {show} = useContext(DialogContext)!;
  return (
    <View style={styles.screen}>
      <Button title="Show the Modal" onPress={show} />
      <Status />
    </View>
  );
}

function SheetScreen() {
  return (
    <View style={styles.screen}>
      <Text style={styles.title}>Native-stack modal</Text>
      <Button title="Go back" onPress={() => navigationRef.goBack()} />
      <Status />
    </View>
  );
}

export default function App() {
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  const show = () => {
    setDismissed(false);
    setVisible(true);
  };
  const openSheet = () => navigationRef.navigate('Sheet');

  return (
    <SafeAreaProvider>
      <DialogContext.Provider value={{visible, dismissed, show}}>
        <NavigationContainer ref={navigationRef}>
          <Stack.Navigator>
            <Stack.Screen name="Home" component={HomeScreen} />
            <Stack.Screen
              name="Sheet"
              component={SheetScreen}
              options={{presentation: 'modal'}}
            />
          </Stack.Navigator>
        </NavigationContainer>

        {/* App-wide dialog, mounted at the root next to the navigator. */}
        <Modal
          transparent
          animationType="fade"
          visible={visible}
          onDismiss={() => {
            setDismissed(true);
            setVisible(false);
          }}
          onRequestClose={() => setVisible(false)}>
          <View style={styles.scrim}>
            <View style={styles.dialog}>
              <Text style={styles.title}>The Modal is showing</Text>
              <Button title="Open native-stack modal" onPress={openSheet} />
              <Button title="Close" onPress={() => setVisible(false)} />
            </View>
          </View>
        </Modal>
      </DialogContext.Provider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  screen: {flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16},
  title: {fontSize: 20, fontWeight: '600'},
  status: {marginTop: 24, fontSize: 16, textAlign: 'center'},
  scrim: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  dialog: {
    padding: 24,
    gap: 16,
    borderRadius: 16,
    backgroundColor: 'white',
    alignItems: 'center',
  },
});
