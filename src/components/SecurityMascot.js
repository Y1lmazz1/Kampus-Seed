import React, { useEffect, useRef } from "react";
import { Animated, Easing, View } from "react-native";
import Svg, { Circle, Ellipse, G, Path, Polygon, Rect } from "react-native-svg";

/**
 * Security Chief Seedling Mascot for Login/Auth screen.
 * Layered SVG + React Native Animated groups (body, sprout leaves, navy security cap with golden badge,
 * clip-on walkie-talkie, eyes looking right/away, and animated arms).
 */
export function SecurityMascot({
  size = 112,
  isPasswordFocused = false,
  isEmailFocused = false,
  hasError = false
}) {
  const breatheAnim = useRef(new Animated.Value(0)).current;
  const waveAnim = useRef(new Animated.Value(0)).current;
  const privacyAnim = useRef(new Animated.Value(isPasswordFocused ? 1 : 0)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const breatheLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(breatheAnim, {
          toValue: 1,
          duration: 1800,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: false
        }),
        Animated.timing(breatheAnim, {
          toValue: 0,
          duration: 1800,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: false
        })
      ])
    );

    const waveLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(waveAnim, {
          toValue: 1,
          duration: 900,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: false
        }),
        Animated.timing(waveAnim, {
          toValue: 0,
          duration: 900,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: false
        })
      ])
    );

    breatheLoop.start();
    waveLoop.start();
    return () => {
      breatheLoop.stop();
      waveLoop.stop();
    };
  }, [breatheAnim, waveAnim]);

  useEffect(() => {
    Animated.timing(privacyAnim, {
      toValue: isPasswordFocused ? 1 : 0,
      duration: 280,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false
    }).start();
  }, [isPasswordFocused, privacyAnim]);

  useEffect(() => {
    if (!hasError) return;
    shakeAnim.setValue(0);
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: -8, duration: 60, useNativeDriver: false }),
      Animated.timing(shakeAnim, { toValue: 8, duration: 60, useNativeDriver: false }),
      Animated.timing(shakeAnim, { toValue: -6, duration: 60, useNativeDriver: false }),
      Animated.timing(shakeAnim, { toValue: 6, duration: 60, useNativeDriver: false }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 60, useNativeDriver: false })
    ]).start();
  }, [hasError, shakeAnim]);

  const bodyY = breatheAnim.interpolate({ inputRange: [0, 1], outputRange: [0, -3] });
  const bodyScaleY = breatheAnim.interpolate({ inputRange: [0, 1], outputRange: [1, 1.03] });
  const capTilt = privacyAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "-10deg"]
  });
  const capDropY = privacyAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, Math.round(size * 0.08)]
  });
  const rightArmWave = waveAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "-14deg"]
  });
  const eyeShiftX = isPasswordFocused ? 5 : isEmailFocused ? 3.5 : 2.8;

  return (
    <Animated.View
      style={{
        width: size,
        height: size,
        transform: [{ translateX: shakeAnim }, { translateY: bodyY }, { scaleY: bodyScaleY }]
      }}
    >
      {/* Katman 1: Gölge, Ayaklar, Gövde, Yapraklar, Telsiz ve Yüz */}
      <Svg width={size} height={size} viewBox="0 0 120 120" style={{ position: "absolute", top: 0, left: 0 }}>
        {/* Zemin Gölgesi */}
        <Ellipse cx="60" cy="107" rx="31" ry="5.5" fill="#0d121c" opacity={0.45} />

        {/* İki Yeşil Filiz Yaprağı */}
        <G>
          <Path d="M60 35Q58 26 54 23" fill="none" stroke="#5b9632" strokeWidth="2.8" strokeLinecap="round" />
          <Path d="M60 35Q63 26 67 22" fill="none" stroke="#5b9632" strokeWidth="2.8" strokeLinecap="round" />
          <Path d="M56 26Q41 19 42 30Q51 35 58 28Z" fill="#82c949" stroke="#5b9632" strokeWidth="1.5" />
          <Path d="M62 27Q69 12 79 19Q75 31 62 27Z" fill="#8ed352" stroke="#5b9632" strokeWidth="1.5" />
        </G>

        {/* Kısa Ayaklar */}
        <Path d="M40 93C40 105 51 106 52 96" fill="#90b387" stroke="#6d8f66" strokeWidth="1.5" />
        <Path d="M68 96C69 106 80 105 80 93" fill="#87a97f" stroke="#6d8f66" strokeWidth="1.5" />

        {/* Sol Kol (Telsiz tarafında) */}
        <Path
          d="M31 68C20 71 19 80 28 81C33 81 36 77 37 73Z"
          fill="#97b98f"
          stroke="#6d8f66"
          strokeWidth="1.4"
        />

        {/* Ana Yuvarlak Tohum Gövdesi */}
        <Path
          d="M60 33C83 33 93 51 93 70C93 89 80 99 60 99C40 99 27 89 27 70C27 51 37 33 60 33Z"
          fill="#97b98f"
          stroke="#6d8f66"
          strokeWidth="1.6"
        />
        {/* Sağ alt hafif gölge şeridi */}
        <Path
          d="M78 44C87 53 91 66 88 80C85 90 75 96 63 97C77 94 84 83 84 68C84 56 81 49 78 44Z"
          fill="#7fa177"
          opacity={0.55}
        />
        {/* Sol üst parlak vurgu */}
        <Ellipse cx="44" cy="46" rx="5.5" ry="2.8" fill="#ffffff" opacity={0.35} transform="rotate(-35 44 46)" />
        <Circle cx="38" cy="52" r="2" fill="#ffffff" opacity={0.28} />

        {/* Kemer ve Klipsli Telsiz (Walkie-Talkie) */}
        <G>
          <Path d="M29 79Q40 84 51 83L51 88Q39 89 29 84Z" fill="#1e2a42" />
          {/* Anten */}
          <Rect x="38.5" y="65" width="2.4" height="10" rx="1.2" fill="#1c2331" />
          {/* Telsiz Gövdesi */}
          <Rect x="35" y="73" width="11" height="17" rx="3" fill="#273142" stroke="#141a24" strokeWidth="1.3" />
          <Rect x="37.2" y="75.5" width="6.6" height="4.5" rx="1" fill="#89a59d" />
          {/* Durum LED'i (Hata varsa kırmızı, yoksa yeşil) */}
          <Circle cx="43.5" cy="74.5" r="1.3" fill={hasError ? "#ef4444" : "#34d399"} />
          <Circle cx="38" cy="83.5" r="0.9" fill="#64748b" />
          <Circle cx="40.5" cy="83.5" r="0.9" fill="#64748b" />
          <Circle cx="43" cy="83.5" r="0.9" fill="#64748b" />
        </G>

        {/* Pembe Yanaklar */}
        <Ellipse cx="50" cy="67" rx="4.8" ry="2.5" fill="#f3a1a8" opacity={0.85} />
        <Ellipse cx="82" cy="66" rx="4.5" ry="2.4" fill="#f3a1a8" opacity={0.85} />

        {/* Gözler (Sağa / yan tarafa bakan katmanlı gözler; şifre modunda gözler kısılır/yana kaçar) */}
        {isPasswordFocused ? (
          <G>
            <Path d="M51 60Q56 56 61 60" fill="none" stroke="#1c232d" strokeWidth="2.4" strokeLinecap="round" />
            <Path d="M72 59Q77 55 82 59" fill="none" stroke="#1c232d" strokeWidth="2.4" strokeLinecap="round" />
            <Path d="M64 65Q67 68 70 65" fill="none" stroke="#1c232d" strokeWidth="2" strokeLinecap="round" />
          </G>
        ) : (
          <G>
            {/* Sol Göz */}
            <Circle cx="56" cy="59" r="5.6" fill="#ffffff" />
            <Circle cx={55 + eyeShiftX} cy="59" r="4.1" fill="#1e272e" />
            <Circle cx={56.2 + eyeShiftX} cy="57.4" r="1.4" fill="#ffffff" />
            {/* Sağ Göz */}
            <Circle cx="76" cy="58.5" r="5.3" fill="#ffffff" />
            <Circle cx={75 + eyeShiftX} cy="58.5" r="3.9" fill="#1e272e" />
            <Circle cx={76.1 + eyeShiftX} cy="57" r="1.3" fill="#ffffff" />
            {/* Gülümseme / Hata İfadesi */}
            {hasError ? (
              <Path d="M62 67Q66.5 63 71 67" fill="none" stroke="#1c232d" strokeWidth="2.2" strokeLinecap="round" />
            ) : (
              <Path d="M62 64.5Q66.5 69 71 64.5" fill="none" stroke="#1c232d" strokeWidth="2.2" strokeLinecap="round" />
            )}
          </G>
        )}
      </Svg>

      {/* Katman 2: Sağ El (El sallama animasyonlu) */}
      <Animated.View
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: size,
          height: size,
          transform: [{ rotate: rightArmWave }]
        }}
      >
        <Svg width={size} height={size} viewBox="0 0 120 120">
          <Path
            d="M89 63C98 56 105 63 97 72C93 76 89 75 88 71Z"
            fill="#97b98f"
            stroke="#6d8f66"
            strokeWidth="1.4"
          />
        </Svg>
      </Animated.View>

      {/* Katman 3: Altın Rozetli Lacivert Güvenlik Şapkası (Şifre girerken hafifçe öne eğilir) */}
      <Animated.View
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: size,
          height: size,
          transform: [{ translateY: capDropY }, { rotate: capTilt }]
        }}
      >
        <Svg width={size} height={size} viewBox="0 0 120 120">
          {/* Şapka Gövdesi */}
          <Path
            d="M52 38C54 27 83 25 88 37L86 43L52 42Z"
            fill="#1f2e4d"
            stroke="#131c30"
            strokeWidth="1.4"
          />
          {/* Şapka Siperliği */}
          <Path
            d="M51 41Q71 48 91 42Q80 49 62 47Q53 45 51 41Z"
            fill="#131c30"
            stroke="#0b101d"
            strokeWidth="1.2"
          />
          {/* Altın Kalkan Rozet */}
          <Polygon
            points="69,30 75,30 75,35 72,38 69,35"
            fill="#facc15"
            stroke="#b45309"
            strokeWidth="1.1"
          />
          <Polygon points="70.5,31.4 73.5,31.4 73.5,34.4 72,36.2 70.5,34.4" fill="#fef08a" opacity={0.75} />
        </Svg>
      </Animated.View>
    </Animated.View>
  );
}
