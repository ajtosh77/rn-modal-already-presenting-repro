# iOS: `<Modal>` doesn't appear while its view controller is already presenting

Reproducer for a React Native 0.89.1 bug: a `<Modal>` rendered outside a presented view controller (a native-stack `presentation: 'modal'` screen, or the `Share` sheet) never appears. `visible` is `true`, `onShow` never fires, and UIKit logs `Attempt to present <RCTFabricModalHostViewController> on <RCTRootViewController> ... which is already presenting ...`.

```sh
cd ReproducerApp
yarn install
cd ios && bundle install && bundle exec pod install && cd ..
yarn ios
```

- **Open native-stack modal**, then **Show the Modal**: status reads `Modal visible: true`, `onShow fired: false`, nothing appears.
- **Open Share sheet, then show the Modal** (React Native only): the Modal is set visible 1.5 s after the sheet opens and doesn't appear.

---

# React Native Reproducer

> [!IMPORTANT]  
> Do not just **fork** this repository, but use instead the [![Use this template](https://img.shields.io/badge/-Use%20this%20template-brightgreen)](https://github.com/cortinico/reproducer-react-native/generate) button on GitHub.

This is the React Native **reproducer** template. 

You can use this template to create a minimal, complete, and reproducible project that the community can use to understand what's your problem. You can read more about the principles of a good reproducible project [here](https://stackoverflow.com/help/mcve).

This template is up to date with `react-native@latest` as you can find it on [npm](https://www.npmjs.com/package/react-native/v/latest).

## How to use this repository

1. Click on [![Use this template](https://img.shields.io/badge/-Use%20this%20template-brightgreen)](https://github.com/cortinico/reproducer-react-native/generate) button to create a new repository starting from this one.
2. Git clone your repository locally.
3. Edit the project to reproduce the failure you're seeing.
4. Push your changes, so that Github Actions can run the CI.
