import { forwardRef } from "react";
import { Text, TextInput, View } from "react-native";
import { Icon } from "../theme/icons";
import { F } from "../theme/tipo";

/** Campo con etiqueta, ayuda y error (el error aparece solo cuando aplica). */
const Field = forwardRef(function Field(
  { label, value, onChangeText, error, ayuda, multiline = false, secureTextEntry, placeholder, keyboardType, autoCapitalize, autoComplete, textContentType, onSubmitEditing, returnKeyType, editable = true, inputStyle, style },
  ref,
) {
  return (
    <View style={[{ flexDirection: "column", gap: 6, width: "100%" }, style]}>
      {label ? <Text style={{ color: "#1A1A1A", fontSize: 14, fontFamily: F.s }}>{label}</Text> : null}
      <TextInput
        ref={ref}
        style={[
          {
            width: "100%",
            paddingRight: 14,
            paddingLeft: 14,
            borderRadius: 12,
            borderWidth: error ? 2 : 1.5,
            borderStyle: "solid",
            borderColor: error ? "#C62828" : "#E6E1D9",
            backgroundColor: "#FFFFFF",
            color: "#1A1A1A",
            fontSize: 16,
            fontFamily: F.s,
          },
          multiline ? { minHeight: 88, paddingTop: 14, paddingBottom: 14, textAlignVertical: "top" } : { height: 52, paddingTop: 0, paddingBottom: 0 },
          !editable && { backgroundColor: "#EFEBE4", color: "#5F5A54" },
          inputStyle,
        ]}
        value={value}
        onChangeText={onChangeText}
        multiline={multiline}
        secureTextEntry={secureTextEntry}
        placeholder={placeholder}
        placeholderTextColor="#8A857F"
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        autoComplete={autoComplete}
        textContentType={textContentType}
        onSubmitEditing={onSubmitEditing}
        returnKeyType={returnKeyType}
        editable={editable}
        accessibilityLabel={label || placeholder}
        accessibilityHint={error || ayuda}
        aria-invalid={error ? true : undefined}
      />
      {error ? (
        <View style={{ alignItems: "center", gap: 6, flexDirection: "row" }} accessibilityLiveRegion="polite">
          <Icon name="aviso" size={16} color="#C62828" strokeWidth={2} />
          <Text style={{ flexShrink: 1, color: "#C62828", fontSize: 13.5, fontFamily: F.s }}>{error}</Text>
        </View>
      ) : ayuda ? (
        <Text style={{ color: "#5F5A54", fontSize: 13, fontFamily: F.s }}>{ayuda}</Text>
      ) : null}
    </View>
  );
});

export default Field;
