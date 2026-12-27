import React, { useEffect, useRef } from "react";
import { Animated, Easing } from "react-native";
import Svg, { Circle, Ellipse, G, Line, Path, Polygon, Rect } from "react-native-svg";

function MascotShadowAndBody({ mascot, accent }) {
  const m = mascot || {};
  const body = m.bodyColor || "#8fd19e";
  const shade = m.shadeColor || "#2d5238";
  const cheek = m.cheekColor || "#f48fb1";
  const expr = m.expression || "happy";
  const pose = m.pose || "jumping";
  const activity = m.activity || "waving";

  const isJumping = pose === "jumping";
  const isRolling = pose === "rolling";
  const isLounging = pose === "lounging";

  return (
    <G>
      {/* Zemin Gölgesi */}
      {!isRolling ? (
        <Ellipse
          cx="50"
          cy="90"
          rx={isJumping ? 15 : isLounging ? 26 : 23}
          ry={isJumping ? 3.2 : 4.5}
          fill="#0d121c"
          opacity={isJumping ? 0.22 : 0.34}
        />
      ) : (
        <G opacity={0.55}>
          <Path d="M12 48A38 38 0 0 1 26 20" fill="none" stroke={accent} strokeWidth="2" strokeLinecap="round" />
          <Path d="M88 52A38 38 0 0 1 74 80" fill="none" stroke={accent} strokeWidth="2" strokeLinecap="round" />
        </G>
      )}

      {/* Kısa Ayaklar */}
      <Path
        d={isJumping ? "M35 81C35 89 44 89 45 82" : "M34 80C34 90 44 91 45 83"}
        fill={body}
        stroke={shade}
        strokeWidth="1.6"
      />
      <Path
        d={isJumping ? "M55 82C56 89 65 89 65 81" : "M55 83C56 91 66 90 66 80"}
        fill={body}
        stroke={shade}
        strokeWidth="1.6"
      />

      {/* Ana Yuvarlak Tohum Gövdesi */}
      <Path
        d="M50 26C70 26 78 41 78 58C78 75 67 84 50 84C33 84 22 75 22 58C22 41 30 26 50 26Z"
        fill={body}
        stroke={shade}
        strokeWidth="1.7"
      />
      {/* Sağ Alt Hafif Gölge Şeridi (Flat Vector Minimal Shading) */}
      <Path
        d="M65 35C73 43 76 55 74 67C71 76 63 81 53 82C65 79 70 70 70 57C70 46 68 40 65 35Z"
        fill={shade}
        opacity={0.18}
      />
      {/* Sol Üst Parlak Vurgu */}
      <Ellipse cx="36" cy="38" rx="4.8" ry="2.4" fill="#ffffff" opacity={0.34} transform="rotate(-32 36 38)" />
      <Circle cx="31" cy="43" r="1.7" fill="#ffffff" opacity={0.26} />

      {/* Pembe Yanaklar */}
      <Ellipse cx="34" cy="59" rx="4.2" ry="2.3" fill={cheek} opacity={0.78} />
      <Ellipse cx="66" cy="59" rx="4.2" ry="2.3" fill={cheek} opacity={0.78} />

      {/* Yüz İfadesi */}
      {expr === "sleepy" ? (
        <G>
          <Path d="M36 52Q40 56 44 52" fill="none" stroke={shade} strokeWidth="2.2" strokeLinecap="round" />
          <Path d="M56 52Q60 56 64 52" fill="none" stroke={shade} strokeWidth="2.2" strokeLinecap="round" />
          <Circle cx="50" cy="60" r="2" fill={shade} />
        </G>
      ) : expr === "wink" ? (
        <G>
          <Path d="M36 53Q40 48 44 53" fill="none" stroke={shade} strokeWidth="2.2" strokeLinecap="round" />
          <Circle cx="60" cy="52" r="4.8" fill="#ffffff" />
          <Circle cx="60.8" cy="52" r="3.5" fill={shade} />
          <Circle cx="61.8" cy="50.5" r="1.2" fill="#ffffff" />
          <Path d="M45 59Q50 64 55 59" fill="none" stroke={shade} strokeWidth="2" strokeLinecap="round" />
        </G>
      ) : expr === "thinking" ? (
        <G>
          <Circle cx="40" cy="50" r="4.5" fill="#ffffff" />
          <Circle cx="41" cy="49.5" r="3.3" fill={shade} />
          <Circle cx="42" cy="48.2" r="1.1" fill="#ffffff" />
          <Circle cx="60" cy="50" r="4.5" fill="#ffffff" />
          <Circle cx="61" cy="49.5" r="3.3" fill={shade} />
          <Circle cx="62" cy="48.2" r="1.1" fill="#ffffff" />
          <Path d="M46 60Q50 58 54 60" fill="none" stroke={shade} strokeWidth="2" strokeLinecap="round" />
        </G>
      ) : (
        <G>
          <Circle cx="40" cy="52" r="4.9" fill="#ffffff" />
          <Circle cx="40.6" cy="52" r="3.6" fill={shade} />
          <Circle cx="60" cy="52" r="4.9" fill="#ffffff" />
          <Circle cx="60.6" cy="52" r="3.6" fill={shade} />
          {expr === "starry" ? (
            <G>
              <Polygon points="40.6,49.5 41.4,51.2 43,52 41.4,52.8 40.6,54.5 39.8,52.8 38.2,52 39.8,51.2" fill="#ffffff" />
              <Polygon points="60.6,49.5 61.4,51.2 63,52 61.4,52.8 60.6,54.5 59.8,52.8 58.2,52 59.8,51.2" fill="#ffffff" />
            </G>
          ) : (
            <G>
              <Circle cx="41.8" cy="50.5" r="1.3" fill="#ffffff" />
              <Circle cx="61.8" cy="50.5" r="1.3" fill="#ffffff" />
            </G>
          )}
          {activity === "singing" ? (
            <Circle cx="50" cy="61" r="3.1" fill={shade} />
          ) : (
            <Path d="M45 58Q50 64 55 58" fill="none" stroke={shade} strokeWidth="2.1" strokeLinecap="round" />
          )}
        </G>
      )}
    </G>
  );
}

function MascotLeavesLayer({ mascot, accent }) {
  const m = mascot || {};
  const shade = m.shadeColor || "#2d5238";
  const leaf = m.leafColor || "#6ec86b";
  const leafStyle = m.leafStyle || "twin";

  if (leafStyle === "curled") {
    return (
      <G>
        <Path d="M50 28Q48 16 57 14" fill="none" stroke={shade} strokeWidth="2.4" strokeLinecap="round" />
        <Path d="M56 14Q67 8 69 18Q60 23 56 14Z" fill={leaf} stroke={shade} strokeWidth="1.5" />
      </G>
    );
  }

  return (
    <G>
      <Path d="M50 28Q48 20 45 17" fill="none" stroke={shade} strokeWidth="2.2" strokeLinecap="round" />
      <Path d="M50 28Q52 20 55 17" fill="none" stroke={shade} strokeWidth="2.2" strokeLinecap="round" />
      <Path d="M47 19Q34 12 34 22Q42 27 48 21Z" fill={leaf} stroke={shade} strokeWidth="1.5" />
      <Path d="M52 20Q59 8 67 15Q63 25 52 20Z" fill={leaf} stroke={shade} strokeWidth="1.5" />
      {leafStyle === "bloom" ? (
        <Circle cx="50" cy="14" r="3.8" fill={accent} stroke={shade} strokeWidth="1.2" />
      ) : null}
    </G>
  );
}

function MascotArmsAndActivityLayer({ mascot, accent }) {
  const m = mascot || {};
  const body = m.bodyColor || "#8fd19e";
  const shade = m.shadeColor || "#2d5238";
  const expr = m.expression || "happy";
  const pose = m.pose || "jumping";
  const activity = m.activity || "waving";

  const isJumping = pose === "jumping";
  const isDancing = pose === "dancing";

  return (
    <G>
      {/* Sol Kol */}
      <Path
        d={
          isJumping
            ? "M25 51C16 44 13 51 20 56C24 59 27 57 27 54Z"
            : "M24 58C15 60 15 68 23 68C27 68 29 64 29 61Z"
        }
        fill={body}
        stroke={shade}
        strokeWidth="1.5"
      />

      {/* Sağ Kol */}
      <Path
        d={
          isJumping || isDancing || activity === "waving"
            ? "M75 53C83 45 89 51 82 59C79 62 75 61 74 58Z"
            : expr === "thinking"
            ? "M75 50C83 45 86 52 80 57C77 59 74 57 74 54Z"
            : "M76 58C85 60 85 68 77 68C73 68 71 64 71 61Z"
        }
        fill={body}
        stroke={shade}
        strokeWidth="1.5"
      />

      {/* Aktivite Katmanı */}
      {activity === "reading" ? (
        <G>
          <Path d="M35 67L50 71L50 83L35 79Z" fill="#f8fafc" stroke={shade} strokeWidth="1.4" />
          <Path d="M65 67L50 71L50 83L65 79Z" fill="#e2e8f0" stroke={shade} strokeWidth="1.4" />
          <Line x1="39" y1="72" x2="47" y2="74" stroke={shade} strokeWidth="1" opacity={0.5} />
          <Line x1="53" y1="74" x2="61" y2="72" stroke={shade} strokeWidth="1" opacity={0.5} />
        </G>
      ) : activity === "painting" ? (
        <G>
          <Ellipse cx="24" cy="70" rx="8.5" ry="6" fill="#fde68a" stroke={shade} strokeWidth="1.4" />
          <Circle cx="21" cy="69" r="1.5" fill="#ef4444" />
          <Circle cx="25" cy="68" r="1.5" fill="#38bdf8" />
          <Circle cx="27" cy="71" r="1.5" fill="#22c55e" />
          <Line x1="74" y1="60" x2="86" y2="46" stroke="#92400e" strokeWidth="2.2" strokeLinecap="round" />
          <Circle cx="86.5" cy="45.5" r="2.2" fill={accent} />
        </G>
      ) : activity === "singing" ? (
        <G>
          <Path d="M80 38V27L88 25V36" fill="none" stroke={accent} strokeWidth="1.8" strokeLinecap="round" />
          <Circle cx="78" cy="38" r="2.4" fill={accent} />
          <Circle cx="86" cy="36" r="2.4" fill={accent} />
          <Path d="M16 33V24L22 22" fill="none" stroke={accent} strokeWidth="1.6" strokeLinecap="round" />
          <Circle cx="14.5" cy="33" r="2" fill={accent} />
        </G>
      ) : activity === "stargazing" ? (
        <G>
          <Line x1="70" y1="57" x2="86" y2="43" stroke={shade} strokeWidth="3.4" strokeLinecap="round" />
          <Circle cx="89" cy="37" r="3" fill="#fde047" />
        </G>
      ) : activity === "coding" ? (
        <G>
          <Rect x="70" y="45" width="16" height="12" rx="2.5" fill="#1e1f35" stroke={accent} strokeWidth="1.5" />
          <Line x1="73" y1="49" x2="82" y2="49" stroke={accent} strokeWidth="1.3" />
          <Line x1="73" y1="53" x2="79" y2="53" stroke="#34d399" strokeWidth="1.3" />
        </G>
      ) : activity === "coffee" ? (
        <G>
          <Rect x="72" y="53" width="11" height="12" rx="2.5" fill="#f8fafc" stroke={shade} strokeWidth="1.4" />
          <Path d="M83 56C87 56 87 62 83 62" fill="none" stroke={shade} strokeWidth="1.4" />
          <Path d="M75 49Q77 45 75 42" fill="none" stroke={accent} strokeWidth="1.2" strokeLinecap="round" />
          <Path d="M79 49Q81 45 79 42" fill="none" stroke={accent} strokeWidth="1.2" strokeLinecap="round" />
        </G>
      ) : activity === "camera" ? (
        <G>
          <Rect x="68" y="49" width="18" height="13" rx="3" fill="#1e1f35" stroke={shade} strokeWidth="1.4" />
          <Circle cx="77" cy="55.5" r="4" fill={accent} stroke="#ffffff" strokeWidth="1.1" />
          <Rect x="72" y="46.5" width="5" height="3" rx="1" fill={shade} />
        </G>
      ) : activity === "gardening" ? (
        <G>
          <Rect x="70" y="53" width="13" height="10" rx="2.5" fill={accent} stroke={shade} strokeWidth="1.3" />
          <Line x1="83" y1="57" x2="90" y2="51" stroke={shade} strokeWidth="2.2" strokeLinecap="round" />
          <Circle cx="92" cy="56" r="1.3" fill="#38bdf8" />
          <Circle cx="90" cy="60" r="1.3" fill="#38bdf8" />
        </G>
      ) : activity === "magic" ? (
        <G>
          <Line x1="72" y1="60" x2="88" y2="41" stroke="#78350f" strokeWidth="2.2" strokeLinecap="round" />
          <Polygon points="89,34 91,38 95,39 91,41 89,45 87,41 83,39 87,38" fill="#facc15" />
        </G>
      ) : activity === "skate" ? (
        <G>
          <Rect x="28" y="87" width="44" height="4.5" rx="2.2" fill={accent} stroke={shade} strokeWidth="1.2" />
          <Circle cx="36" cy="93.5" r="2.8" fill={shade} />
          <Circle cx="64" cy="93.5" r="2.8" fill={shade} />
        </G>
      ) : activity === "writing" ? (
        <G>
          <Rect x="38" y="69" width="24" height="14" rx="2" fill="#fef3c7" stroke={shade} strokeWidth="1.3" />
          <Line x1="42" y1="74" x2="56" y2="74" stroke={shade} strokeWidth="1.1" opacity={0.55} />
          <Line x1="58" y1="72" x2="71" y2="58" stroke={accent} strokeWidth="2.4" strokeLinecap="round" />
        </G>
      ) : null}
    </G>
  );
}

function MascotAccessoryLayer({ mascot, accent }) {
  const m = mascot || {};
  const shade = m.shadeColor || "#2d5238";
  const acc = m.accessory || "none";

  if (acc === "glasses") {
    return (
      <G>
        <Circle cx="40" cy="52" r="7.5" fill="none" stroke={shade} strokeWidth="1.8" />
        <Circle cx="60" cy="52" r="7.5" fill="none" stroke={shade} strokeWidth="1.8" />
        <Line x1="47.5" y1="52" x2="52.5" y2="52" stroke={shade} strokeWidth="1.8" />
      </G>
    );
  }
  if (acc === "band") {
    return (
      <G>
        <Path d="M27 39Q50 32 73 39L72 45Q50 38 28 45Z" fill={accent} stroke={shade} strokeWidth="1.4" />
        <Path d="M29 41Q50 35 71 41" fill="none" stroke="#ffffff" strokeWidth="1.4" opacity={0.7} />
      </G>
    );
  }
  if (acc === "goggles") {
    return (
      <G>
        <Path d="M27 38Q50 32 73 38" fill="none" stroke={shade} strokeWidth="3.2" />
        <Rect x="31" y="31" width="16" height="11" rx="5" fill="#d9f99d" stroke={shade} strokeWidth="1.6" />
        <Rect x="53" y="31" width="16" height="11" rx="5" fill="#d9f99d" stroke={shade} strokeWidth="1.6" />
      </G>
    );
  }
  if (acc === "visor") {
    return (
      <G>
        <Rect x="30" y="45" width="40" height="12" rx="6" fill={accent} opacity={0.82} stroke={shade} strokeWidth="1.5" />
        <Line x1="35" y1="49" x2="65" y2="49" stroke="#ffffff" strokeWidth="1.3" opacity={0.75} />
      </G>
    );
  }
  if (acc === "wizard") {
    return (
      <G>
        <Path d="M24 32Q50 25 76 32Q50 37 24 32Z" fill={accent} stroke={shade} strokeWidth="1.5" />
        <Polygon points="34,31 50,8 66,31" fill={accent} stroke={shade} strokeWidth="1.5" />
        <Circle cx="50" cy="19" r="2.2" fill="#fde047" />
      </G>
    );
  }
  if (acc === "crown") {
    return (
      <G>
        <Polygon points="34,31 37,16 44,24 50,14 56,24 63,16 66,31" fill="#facc15" stroke="#b45309" strokeWidth="1.5" />
        <Circle cx="50" cy="24" r="2" fill="#ef4444" />
      </G>
    );
  }
  if (acc === "headphones") {
    return (
      <G>
        <Path d="M23 50C23 26 77 26 77 50" fill="none" stroke={shade} strokeWidth="3" />
        <Rect x="17" y="44" width="8" height="15" rx="4" fill={accent} stroke={shade} strokeWidth="1.4" />
        <Rect x="75" y="44" width="8" height="15" rx="4" fill={accent} stroke={shade} strokeWidth="1.4" />
      </G>
    );
  }
  if (acc === "beret") {
    return (
      <G>
        <Ellipse cx="54" cy="27" rx="20" ry="8" fill={accent} stroke={shade} strokeWidth="1.5" transform="rotate(10 54 27)" />
        <Line x1="56" y1="16" x2="58" y2="20" stroke={shade} strokeWidth="2" strokeLinecap="round" />
      </G>
    );
  }
  if (acc === "scarf") {
    return (
      <G>
        <Path d="M26 67Q50 75 74 67L72 74Q50 81 28 74Z" fill={accent} stroke={shade} strokeWidth="1.3" />
        <Path d="M58 72L64 85L55 86L52 74Z" fill={accent} stroke={shade} strokeWidth="1.3" />
      </G>
    );
  }
  if (acc === "halo") {
    return (
      <Ellipse cx="50" cy="14" rx="16" ry="4.2" fill="none" stroke="#fde047" strokeWidth="2.4" />
    );
  }
  if (acc === "grad_cap") {
    return (
      <G>
        <Polygon points="26,28 50,18 74,28 50,36" fill="#1e293b" stroke="#0f172a" strokeWidth="1.4" />
        <Line x1="70" y1="29" x2="72" y2="41" stroke="#facc15" strokeWidth="1.8" />
        <Circle cx="72" cy="42" r="2.2" fill="#facc15" />
      </G>
    );
  }
  return null;
}

export function MascotSvgElements({ mascot, accent = "#9e95e8" }) {
  return (
    <G>
      <MascotLeavesLayer mascot={mascot} accent={accent} />
      <MascotShadowAndBody mascot={mascot} accent={accent} />
      <MascotArmsAndActivityLayer mascot={mascot} accent={accent} />
      <MascotAccessoryLayer mascot={mascot} accent={accent} />
    </G>
  );
}

/**
 * Layered Animated Mascot for Theme Cards & World Landscapes.
 * Separate Animated.View layers for body/pose, sprout leaves, arms/activity props, and accessories.
 */
export function MascotCharacter({ mascot, accent = "#9e95e8", size = 84, animated = true }) {
  const pose = mascot?.pose || "jumping";
  const poseAnim = useRef(new Animated.Value(0)).current;
  const subAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!animated) return;
    poseAnim.setValue(0);
    subAnim.setValue(0);

    const duration =
      pose === "rolling" || pose === "spinning"
        ? 2000
        : pose === "jumping" || pose === "celebrating"
        ? 1050
        : pose === "sprinting"
        ? 1250
        : pose === "dancing"
        ? 1400
        : pose === "lounging"
        ? 2800
        : 2400;

    const mainLoop = Animated.loop(
      Animated.timing(poseAnim, {
        toValue: 1,
        duration,
        easing: pose === "rolling" || pose === "spinning" ? Easing.linear : Easing.inOut(Easing.sin),
        useNativeDriver: false
      })
    );

    const subLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(subAnim, {
          toValue: 1,
          duration: 850,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: false
        }),
        Animated.timing(subAnim, {
          toValue: 0,
          duration: 850,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: false
        })
      ])
    );

    mainLoop.start();
    subLoop.start();
    return () => {
      mainLoop.stop();
      subLoop.stop();
    };
  }, [poseAnim, subAnim, animated, pose]);

  let translateX = 0;
  let translateY = 0;
  let rotate = "0deg";
  let scaleX = 1;
  let scaleY = 1;

  if (animated) {
    if (pose === "jumping") {
      translateY = poseAnim.interpolate({ inputRange: [0, 0.5, 1], outputRange: [2, -Math.round(size * 0.18), 2] });
      scaleY = poseAnim.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.92, 1.07, 0.92] });
      scaleX = poseAnim.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1.06, 0.94, 1.06] });
      rotate = poseAnim.interpolate({ inputRange: [0, 0.5, 1], outputRange: ["-5deg", "5deg", "-5deg"] });
    } else if (pose === "rolling") {
      translateX = poseAnim.interpolate({
        inputRange: [0, 0.5, 1],
        outputRange: [-Math.round(size * 0.16), Math.round(size * 0.16), -Math.round(size * 0.16)]
      });
      translateY = poseAnim.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: [2, -3, 2, -3, 2] });
      rotate = poseAnim.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "360deg"] });
    } else if (pose === "lounging") {
      translateY = Math.round(size * 0.14);
      rotate = poseAnim.interpolate({ inputRange: [0, 0.5, 1], outputRange: ["-78deg", "-72deg", "-78deg"] });
      scaleY = poseAnim.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 1.04, 1] });
    } else if (pose === "floating") {
      translateY = poseAnim.interpolate({ inputRange: [0, 0.5, 1], outputRange: [-2, -Math.round(size * 0.14), -2] });
      rotate = poseAnim.interpolate({ inputRange: [0, 0.5, 1], outputRange: ["-14deg", "16deg", "-14deg"] });
    } else if (pose === "peeking") {
      translateY = poseAnim.interpolate({ inputRange: [0, 0.5, 1], outputRange: [6, -3, 6] });
      rotate = poseAnim.interpolate({ inputRange: [0, 0.5, 1], outputRange: ["-15deg", "15deg", "-15deg"] });
    } else if (pose === "spinning") {
      translateY = poseAnim.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, -8, 0] });
      rotate = poseAnim.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "360deg"] });
    } else if (pose === "stretching") {
      scaleY = poseAnim.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.9, 1.13, 0.9] });
      scaleX = poseAnim.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1.08, 0.92, 1.08] });
    } else if (pose === "celebrating") {
      translateY = poseAnim.interpolate({ inputRange: [0, 0.5, 1], outputRange: [2, -Math.round(size * 0.2), 2] });
      rotate = poseAnim.interpolate({ inputRange: [0, 0.25, 0.75, 1], outputRange: ["0deg", "-10deg", "10deg", "0deg"] });
    } else if (pose === "sprinting") {
      translateX = poseAnim.interpolate({
        inputRange: [0, 0.5, 1],
        outputRange: [-Math.round(size * 0.14), Math.round(size * 0.14), -Math.round(size * 0.14)]
      });
      translateY = poseAnim.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: [0, -5, 0, -5, 0] });
      rotate = poseAnim.interpolate({ inputRange: [0, 0.5, 1], outputRange: ["-10deg", "10deg", "-10deg"] });
    } else {
      translateX = poseAnim.interpolate({ inputRange: [0, 0.5, 1], outputRange: [-6, 6, -6] });
      translateY = poseAnim.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: [0, -7, 0, -7, 0] });
      rotate = poseAnim.interpolate({ inputRange: [0, 0.5, 1], outputRange: ["-11deg", "11deg", "-11deg"] });
    }
  }

  const leafRotate = animated ? subAnim.interpolate({ inputRange: [0, 1], outputRange: ["-6deg", "6deg"] }) : "0deg";
  const armRotate = animated ? subAnim.interpolate({ inputRange: [0, 1], outputRange: ["-7deg", "7deg"] }) : "0deg";
  const accTranslateY = animated ? subAnim.interpolate({ inputRange: [0, 1], outputRange: [0, -1.5] }) : 0;

  return (
    <Animated.View
      style={{
        width: size,
        height: size,
        transform: [{ translateX }, { translateY }, { rotate }, { scaleX }, { scaleY }]
      }}
    >
      {/* Katman 1: Filiz / Yapraklar */}
      <Animated.View
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: size,
          height: size,
          transform: [{ rotate: leafRotate }]
        }}
      >
        <Svg width={size} height={size} viewBox="0 0 100 100">
          <MascotLeavesLayer mascot={mascot} accent={accent} />
        </Svg>
      </Animated.View>

      {/* Katman 2: Gövde, Ayaklar ve Yüz */}
      <Svg width={size} height={size} viewBox="0 0 100 100" style={{ position: "absolute", top: 0, left: 0 }}>
        <MascotShadowAndBody mascot={mascot} accent={accent} />
      </Svg>

      {/* Katman 3: Kollar ve Aktivite Objeleri */}
      <Animated.View
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: size,
          height: size,
          transform: [{ rotate: armRotate }]
        }}
      >
        <Svg width={size} height={size} viewBox="0 0 100 100">
          <MascotArmsAndActivityLayer mascot={mascot} accent={accent} />
        </Svg>
      </Animated.View>

      {/* Katman 4: Şapka / Gözlük / Aksesuar */}
      <Animated.View
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: size,
          height: size,
          transform: [{ translateY: accTranslateY }]
        }}
      >
        <Svg width={size} height={size} viewBox="0 0 100 100">
          <MascotAccessoryLayer mascot={mascot} accent={accent} />
        </Svg>
      </Animated.View>
    </Animated.View>
  );
}
