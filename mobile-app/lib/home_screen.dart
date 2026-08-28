import 'package:flutter/material.dart';

/// Placeholder Home screen — different view for Artisan vs Buyer
/// will be built out when that screen is requested.
class HomeScreen extends StatelessWidget {
  final String role; // "artisan" | "buyer"

  const HomeScreen({super.key, required this.role});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Home')),
      body: Center(
        child: Text('Logged in as $role\n(Home UI coming next)'),
      ),
    );
  }
}