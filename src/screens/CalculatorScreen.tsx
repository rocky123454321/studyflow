import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  ScrollView,
} from 'react-native';
import { Colors, Typography, Spacing, BorderRadius } from '../../src/styles/theme';

type ButtonType = 'num' | 'op' | 'fn' | 'eq' | 'clr';

interface CalcButton {
  label: string;
  type: ButtonType;
  value: string;
  wide?: boolean;
}

const buttons: CalcButton[][] = [
  [
    { label: 'AC',  type: 'clr', value: 'ac' },
    { label: '+/-', type: 'fn',  value: 'tog' },
    { label: '%',   type: 'fn',  value: 'pct' },
    { label: '÷',   type: 'op',  value: '/' },
  ],
  [
    { label: 'sin', type: 'fn', value: 'sin(' },
    { label: 'cos', type: 'fn', value: 'cos(' },
    { label: 'tan', type: 'fn', value: 'tan(' },
    { label: 'log', type: 'fn', value: 'log(' },
  ],
  [
    { label: '√',   type: 'fn', value: 'sqrt(' },
    { label: 'ln',  type: 'fn', value: 'ln(' },
    { label: 'xʸ',  type: 'fn', value: 'pow' },
    { label: '|x|', type: 'fn', value: 'abs(' },
  ],
  [
    { label: '7', type: 'num', value: '7' },
    { label: '8', type: 'num', value: '8' },
    { label: '9', type: 'num', value: '9' },
    { label: '×', type: 'op',  value: '*' },
  ],
  [
    { label: '4', type: 'num', value: '4' },
    { label: '5', type: 'num', value: '5' },
    { label: '6', type: 'num', value: '6' },
    { label: '−', type: 'op',  value: '-' },
  ],
  [
    { label: '1', type: 'num', value: '1' },
    { label: '2', type: 'num', value: '2' },
    { label: '3', type: 'num', value: '3' },
    { label: '+', type: 'op',  value: '+' },
  ],
  [
    { label: 'π', type: 'fn',  value: 'pi' },
    { label: '0', type: 'num', value: '0' },
    { label: '.', type: 'num', value: '.' },
    { label: '=', type: 'eq',  value: 'eq' },
  ],
];

function fmt(v: number): string {
  if (!isFinite(v)) return 'Error';
  return parseFloat(v.toPrecision(10)).toString();
}

function evaluate(expr: string): number {
  const e = expr
    .replace(/sqrt\(/g, 'Math.sqrt(')
    .replace(/sin\(/g,  'Math.sin(')
    .replace(/cos\(/g,  'Math.cos(')
    .replace(/tan\(/g,  'Math.tan(')
    .replace(/log\(/g,  'Math.log10(')
    .replace(/ln\(/g,   'Math.log(')
    .replace(/abs\(/g,  'Math.abs(')
    .replace(/pi/g,     'Math.PI');
  // eslint-disable-next-line no-eval
  return eval(e);
}

export default function CalculatorScreen() {
  const [expr, setExpr]         = useState('');
  const [display, setDisplay]   = useState('0');
  const [exprLine, setExprLine] = useState('');
  const [hasResult, setHasResult] = useState(false);

  const handlePress = (btn: CalcButton) => {
    const opSymbols: Record<string, string> = { '/': '÷', '*': '×', '-': '−', '+': '+' };

    if (btn.type === 'num') {
      let newExpr   = hasResult ? btn.value : expr + btn.value;
      let newDisplay = hasResult
        ? btn.value
        : display === '0' && btn.value !== '.'
          ? btn.value
          : display + btn.value;
      if (btn.value === '.' && display.includes('.')) return;
      setExpr(newExpr);
      setDisplay(newDisplay);
      setExprLine(newExpr);
      setHasResult(false);
      return;
    }

    if (btn.type === 'op') {
      const newExpr = expr + btn.value;
      setExpr(newExpr);
      setDisplay(opSymbols[btn.value] || btn.value);
      setExprLine(newExpr);
      setHasResult(false);
      return;
    }

    if (btn.type === 'fn') {
      if (btn.value === 'tog') {
        try {
          const v = evaluate(expr) * -1;
          setExpr(String(v));
          setDisplay(fmt(v));
          setExprLine(String(v));
        } catch {}
        return;
      }
      if (btn.value === 'pct') {
        try {
          const v = evaluate(expr) / 100;
          setExpr(String(v));
          setDisplay(fmt(v));
          setExprLine(String(v));
        } catch {}
        return;
      }
      if (btn.value === 'pi') {
        const newExpr = expr + 'pi';
        setExpr(newExpr);
        setDisplay('π');
        setExprLine(newExpr);
        setHasResult(false);
        return;
      }
      if (btn.value === 'pow') {
        const newExpr = expr + '**';
        setExpr(newExpr);
        setDisplay('^');
        setExprLine(newExpr);
        setHasResult(false);
        return;
      }
      const newExpr = (hasResult ? '' : expr) + btn.value;
      setExpr(newExpr);
      setDisplay(btn.value);
      setExprLine(newExpr);
      setHasResult(false);
      return;
    }

    if (btn.type === 'clr') {
      setExpr('');
      setDisplay('0');
      setExprLine('');
      setHasResult(false);
      return;
    }

    if (btn.type === 'eq') {
      try {
        const v = evaluate(expr);
        setExprLine(expr + ' =');
        setDisplay(fmt(v));
        setExpr(String(v));
        setHasResult(true);
      } catch {
        setDisplay('Error');
      }
      return;
    }
  };

  const getBtnStyle = (type: ButtonType) => {
    switch (type) {
      case 'num': return styles.btnNum;
      case 'op':  return styles.btnOp;
      case 'fn':  return styles.btnFn;
      case 'eq':  return styles.btnEq;
      case 'clr': return styles.btnClr;
    }
  };

  const getBtnTextStyle = (type: ButtonType) => {
    switch (type) {
      case 'op':  return styles.btnTextOp;
      case 'eq':  return styles.btnTextEq;
      case 'clr': return styles.btnTextClr;
      default:    return styles.btnText;
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#171717" />

      {/* Display */}
      <View style={styles.display}>
        <Text style={styles.exprLine} numberOfLines={2}>{exprLine}</Text>
        <Text style={styles.result} numberOfLines={1} adjustsFontSizeToFit>
          {display}
        </Text>
      </View>

      {/* Buttons */}
      <View style={styles.pad}>
        {buttons.map((row, ri) => (
          <View key={ri} style={styles.row}>
            {row.map((btn) => (
              <TouchableOpacity
                key={btn.label}
                style={[styles.btn, getBtnStyle(btn.type)]}
                activeOpacity={0.7}
                onPress={() => handlePress(btn)}
              >
                <Text style={[styles.btnText, getBtnTextStyle(btn.type)]}>
                  {btn.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#171717',
  },
  display: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'flex-end',
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.lg,
  },
  exprLine: {
    fontFamily: Typography.bodyFont,
    fontSize: Typography.sm,
    color: '#8E8E93',
    textAlign: 'right',
    marginBottom: 4,
  },
  result: {
    fontFamily: Typography.bodyFont,
    fontSize: Typography['5xl'],
    fontWeight: '300',
    color: '#FFFFFF',
    letterSpacing: -1,
    textAlign: 'right',
  },
  pad: {
    backgroundColor: '#FAFAFA',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: Spacing.base,
    gap: Spacing.sm,
  },
  row: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  btn: {
    flex: 1,
    height: 58,
    borderRadius: BorderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnNum: { backgroundColor: '#FFFFFF', borderWidth: 0.5, borderColor: '#EEEEEE' },
  btnOp:  { backgroundColor: '#EEEDFE' },
  btnFn:  { backgroundColor: '#F5F5F5' },
  btnEq:  { backgroundColor: Colors.primary },
  btnClr: { backgroundColor: '#FAECE7' },
  btnText:    { fontFamily: Typography.bodyMedium, fontSize: Typography.base, color: Colors.textPrimary },
  btnTextOp:  { fontFamily: Typography.bodyMedium, fontSize: Typography.base, color: '#534AB7' },
  btnTextEq:  { fontFamily: Typography.bodyMedium, fontSize: Typography.base, color: '#FFFFFF' },
  btnTextClr: { fontFamily: Typography.bodyMedium, fontSize: Typography.base, color: '#993C1D' },
});