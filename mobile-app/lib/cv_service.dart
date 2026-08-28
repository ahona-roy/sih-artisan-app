import 'dart:convert';
import 'package:http/http.dart' as http;
import 'api_config.dart';

/// Result of POST /api/cv/recognize — API_Contracts.md section 1.
class CvRecognitionResult {
  final String category;
  final String material;
  final List<String> colors;
  final String style;
  final double confidence;

  CvRecognitionResult({
    required this.category,
    required this.material,
    required this.colors,
    required this.style,
    required this.confidence,
  });

  factory CvRecognitionResult.fromJson(Map<String, dynamic> json) {
    return CvRecognitionResult(
      category: json['category'] as String,
      material: json['material'] as String,
      colors: List<String>.from(json['colors'] as List),
      style: json['style'] as String,
      confidence: (json['confidence'] as num).toDouble(),
    );
  }
}

class CvService {
  /// Calls POST /api/cv/recognize with { "image_base64": "..." }.
  static Future<CvRecognitionResult> recognize(String imageBase64) async {
    final uri = Uri.parse('${ApiConfig.cvServiceBaseUrl}/api/cv/recognize');

    final http.Response response = await http.post(
      uri,
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode({'image_base64': imageBase64}),
    );

    final Map<String, dynamic> body =
        jsonDecode(response.body) as Map<String, dynamic>;

    if (response.statusCode != 200 || body['error'] == true) {
      throw ServiceException(
        (body['message'] as String?) ?? 'Could not recognize the image.',
      );
    }

    return CvRecognitionResult.fromJson(body);
  }
}

class ServiceException implements Exception {
  final String message;
  ServiceException(this.message);

  @override
  String toString() => message;
}