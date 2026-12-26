/**
 * Reproducer: an iOS <Modal> never shows while the view controller it
 * presents from is already presenting another view controller.
 *
 * The <Modal> below is rendered at the root of the app, next to the
 * navigator, the way apps mount an app-wide dialog. Its presenting view
 * controller is the root view controller. When that controller is already
 * presenting something that is not a React Native <Modal> (a native-stack
 * `presentation: 'modal'` screen, the Share sheet, a native SDK's sheet),
 * UIKit refuses the presentation:
 *
 *   Attempt to present <RCTFabricModalHostViewController> on
 *   <RCTRootViewController> (from <RCTRootViewController>) which is already
 *   presenting <...>.
 *
 * The Modal never appears and `onShow` never fires, while `visible` is true.
 *
 * Two ways to see it:
 *   1. "Open native-stack modal", then "Show the Modal" on that screen.
 *   2. "Open Share sheet, then show the Modal" (React Native only, no
 *      third-party code): the Modal is set visible 1.5 s after the Share sheet
 *      opens.
 */

import React, {createContext, useContext, useEffect, useState} from 'react';
import {
  Button,
  Modal,
  Settings,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  NavigationContainer,
  createNavigationContainerRef,
} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {SafeAreaProvider} from 'react-native-safe-area-context';

type Routes = {Home: undefined; Sheet: undefined};
const Stack = createNativeStackNavigator<Routes>();
const navigationRef = createNavigationContainerRef<Routes>();

type DialogState = {
  visible: boolean;
  shown: boolean;
  show: () => void;
  hide: () => void;
};
const DialogContext = createContext<DialogState | null>(null);
const useDialog = () => useContext(DialogContext)!;

function Status() {
  const {visible, shown} = useDialog();
  return (
    <Text testID="status" style={styles.status}>
      {`Modal visible: ${visible}\nonShow fired: ${shown}`}
    </Text>
  );
}

function HomeScreen() {
  const {show} = useDialog();
  return (
    <View style={styles.screen}>
      <Button
        title="Open native-stack modal"
        onPress={() => navigationRef.navigate('Sheet')}
      />
      <Button
        title="Open Share sheet, then show the Modal"
        onPress={() => {
          Share.share({message: 'Reproducer'});
          setTimeout(show, 1500);
        }}
      />
      <Button title="Show the Modal" onPress={show} />
      <Status />
    </View>
  );
}

function SheetScreen() {
  const {show} = useDialog();
  return (
    <View style={styles.screen}>
      <Text style={styles.title}>Native-stack modal</Text>
      <Button title="Show the Modal" onPress={show} />
      <Status />
    </View>
  );
}

export default function App() {
  const [visible, setVisible] = useState(false);
  const [shown, setShown] = useState(false);
  const dialog: DialogState = {
    visible,
    shown,
    show: () => {
      setShown(false);
      setVisible(true);
    },
    hide: () => setVisible(false),
  };

  // Launch with `-autorun sheet` or `-autorun share` to run a scenario
  // without tapping (simctl launch ... -autorun sheet).
  useEffect(() => {
    const autorun = Settings.get('autorun');
    if (autorun === 'sheet') {
      setTimeout(() => navigationRef.navigate('Sheet'), 1000);
      setTimeout(dialog.show, 2500);
    } else if (autorun === 'share') {
      setTimeout(() => {
        Share.share({message: 'Reproducer'});
        setTimeout(dialog.show, 1500);
      }, 1000);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <SafeAreaProvider>
      <DialogContext.Provider value={dialog}>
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
          onShow={() => setShown(true)}
          onRequestClose={dialog.hide}>
          <View style={styles.scrim}>
            <View style={styles.dialog}>
              <Text style={styles.title}>The Modal is showing</Text>
              <Button title="Close" onPress={dialog.hide} />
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
