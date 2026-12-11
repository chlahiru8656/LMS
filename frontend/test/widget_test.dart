import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:provider/provider.dart';
import 'package:lms_bml/main.dart';
import 'package:lms_bml/providers/auth_provider.dart';
import 'package:lms_bml/screens/auth/register_screen.dart';

void main() {
  testWidgets('app renders the LMS shell', (WidgetTester tester) async {
    await tester.pumpWidget(
      MultiProvider(
        providers: [
          ChangeNotifierProvider(create: (_) => AuthProvider()),
        ],
        child: const LMSApp(),
      ),
    );
    await tester.pump();

    expect(find.byType(MaterialApp), findsOneWidget);
    expect(find.byType(CircularProgressIndicator), findsOneWidget);
  });

  testWidgets('registration explains role approval and password rules', (WidgetTester tester) async {
    await tester.pumpWidget(
      MultiProvider(
        providers: [
          ChangeNotifierProvider(create: (_) => AuthProvider()),
        ],
        child: const MaterialApp(home: RegisterScreen()),
      ),
    );

    expect(find.text('Requested role'), findsOneWidget);
    expect(find.text('Your requested role will only be active after admin approval.'), findsOneWidget);
    expect(find.text('8+ characters with lowercase, uppercase, number and symbol'), findsOneWidget);

    await tester.tap(find.byType(DropdownButtonFormField<String>));
    await tester.pumpAndSettle();
    expect(find.text('Course Coordinator'), findsOneWidget);
    expect(find.text('Lab Technical Officer'), findsOneWidget);
  });
}
