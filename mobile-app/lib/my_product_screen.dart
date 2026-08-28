import 'package:flutter/material.dart';

/// Placeholder "My Products" screen — grid/list of the artisan's own
/// products (GET /api/products?artisan_id=...). Will be built out
/// fully when that screen is requested.
class MyProductsScreen extends StatelessWidget {
  final String role;

  const MyProductsScreen({super.key, required this.role});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('My Products')),
      body: const Center(
        child: Text('Product published!\n(My Products list coming next)'),
      ),
    );
  }
}