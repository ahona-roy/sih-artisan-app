import 'dart:convert';
import 'dart:io';
import 'package:flutter/material.dart';
import 'auth_service.dart';
import 'cv_service.dart';
import 'nlp_service.dart';
import 'market_service.dart';
import 'product_service.dart';
import 'my_products_screen.dart';

/// Review Product screen.
///
/// On load, runs the pipeline described in Module_Features_And_Connections.md:
///   1. CV Service    POST /api/cv/recognize        (image -> category/material/colors/style)
///   2. NLP Service   POST /api/nlp/generate-catalog (attrs -> title/description/tags)
///   3. Market Service POST /api/market/suggest-price (attrs -> price range)
/// Then pre-fills the editable fields with the real results.
///
/// Mic button and Publish button are still stubs (see TODOs) —
/// speech-to-text and POST /api/products come in later steps.
class ReviewProductScreen extends StatefulWidget {
  final String role;
  final File imageFile;

  const ReviewProductScreen({
    super.key,
    required this.role,
    required this.imageFile,
  });

  @override
  State<ReviewProductScreen> createState() => _ReviewProductScreenState();
}

class _ReviewProductScreenState extends State<ReviewProductScreen> {
  final _categoryController = TextEditingController();
  final _materialController = TextEditingController();
  final _titleController = TextEditingController();
  final _descriptionController = TextEditingController();
  final _priceController = TextEditingController();

  // Kept around (not shown as editable fields) because Publish
  // needs them for the full POST /api/products payload.
  List<String> _colors = [];
  String _style = '';
  List<String> _tags = [];
  int? _priceSuggested;
  String _titleHi = '';
  String _descriptionHi = '';

  // Same placeholder used for the Market Service call — reused here
  // for the product's "location" field. Replace once a real
  // artisan-location source exists.
  static const String _placeholderLocation = 'Jaipur, Rajasthan';

  bool _isLoading = true;
  String? _errorMessage;
  bool _isListening = false;
  bool _isPublishing = false;

  @override
  void initState() {
    super.initState();
    _runPipeline();
  }

  @override
  void dispose() {
    _categoryController.dispose();
    _materialController.dispose();
    _titleController.dispose();
    _descriptionController.dispose();
    _priceController.dispose();
    super.dispose();
  }

  Future<void> _runPipeline() async {
    setState(() {
      _isLoading = true;
      _errorMessage = null;
    });

    try {
      // Step 1: CV Service — recognize the photo.
      final imageBytes = await widget.imageFile.readAsBytes();
      final imageBase64 = base64Encode(imageBytes);
      final cvResult = await CvService.recognize(imageBase64);

      _colors = cvResult.colors;
      _style = cvResult.style;

      // Step 2: NLP Service — generate title/description/tags.
      final catalogResult = await NlpService.generateCatalog(
        category: cvResult.category,
        material: cvResult.material,
        colors: cvResult.colors,
        style: cvResult.style,
        languages: const ['en', 'hi'],
      );

      _tags = catalogResult.tags;
      final englishText = catalogResult.byLanguage['en'];
      final hindiText = catalogResult.byLanguage['hi'];
      // Note: the contract returns title/description per language
      // (en + hi). This screen only shows English in its editable
      // Title/Description fields — Hindi text is generated and kept
      // in _titleHi/_descriptionHi so Publish can still send both,
      // just not surfaced in the UI yet.
      _titleHi = hindiText?.title ?? '';
      _descriptionHi = hindiText?.description ?? '';

      // Step 3: Market Service — suggest a price.
      // "size" and "location" aren't produced by CV or NLP, so
      // they're placeholders until the app captures real values
      // (e.g. from artisan profile / a size input on this screen).
      const placeholderSize = 'medium';
      final priceResult = await MarketService.suggestPrice(
        category: cvResult.category,
        material: cvResult.material,
        size: placeholderSize,
        location: _placeholderLocation,
      );

      _priceSuggested = priceResult.suggestedPrice;

      // Pre-fill the editable fields with the real results.
      setState(() {
        _categoryController.text = cvResult.category;
        _materialController.text = cvResult.material;
        _titleController.text = englishText?.title ?? '';
        _descriptionController.text = englishText?.description ?? '';
        _priceController.text = priceResult.suggestedPrice.toString();
        _isLoading = false;
      });
    } on ServiceException catch (e) {
      setState(() {
        _errorMessage = e.message;
        _isLoading = false;
      });
    } catch (e) {
      setState(() {
        _errorMessage = 'Something went wrong while processing the photo.';
        _isLoading = false;
      });
    }
  }

  void _onMicPressed() {
    // TODO: record audio, base64-encode it, and call
    // POST /api/nlp/speech-to-text with { audio_base64, language },
    // then drop the returned transcribed_text into the focused field.
    setState(() => _isListening = !_isListening);
  }

  Future<void> _onPublish() async {
    final price = int.tryParse(_priceController.text.trim());
    if (price == null) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Enter a valid price.')),
      );
      return;
    }

    setState(() => _isPublishing = true);

    try {
      final artisanId = await AuthService.getUserId();
      if (artisanId == null) {
        throw Exception('Not logged in.');
      }

      // NOTE: API_Contracts.md's Create Product request expects an
      // "image_url" (a hosted URL, e.g. from Firebase Storage), but
      // the contract doesn't define an image-upload endpoint yet.
      // This screen only has the local file. Using a placeholder
      // until the team adds an upload step/endpoint — swap this out
      // once that exists.
      const placeholderImageUrl = 'https://TODO-upload-endpoint/placeholder.jpg';

      final productId = await ProductService.createProduct(
        artisanId: artisanId,
        imageUrl: placeholderImageUrl,
        category: _categoryController.text.trim(),
        material: _materialController.text.trim(),
        colors: _colors,
        style: _style,
        titleEn: _titleController.text.trim(),
        titleHi: _titleHi,
        descriptionEn: _descriptionController.text.trim(),
        descriptionHi: _descriptionHi,
        tags: _tags,
        priceSuggested: _priceSuggested ?? price,
        priceFinal: price,
        location: _placeholderLocation,
      );

      if (!mounted) return;

      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Product published! (ID: $productId)')),
      );

      Navigator.of(context).pushReplacement(
        MaterialPageRoute(
          builder: (_) => MyProductsScreen(role: widget.role),
        ),
      );
    } on ServiceException catch (e) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(e.message)),
      );
    } catch (e) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Could not publish. Please try again.')),
      );
    } finally {
      if (mounted) setState(() => _isPublishing = false);
    }
  }

  Widget _buildField({
    required String label,
    required TextEditingController controller,
    int maxLines = 1,
    TextInputType keyboardType = TextInputType.text,
  }) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 16),
      child: TextField(
        controller: controller,
        maxLines: maxLines,
        keyboardType: keyboardType,
        decoration: InputDecoration(
          labelText: label,
          border: const OutlineInputBorder(),
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Review Product')),
      body: SafeArea(
        child: _isLoading
            ? _buildLoadingState()
            : _errorMessage != null
                ? _buildErrorState()
                : _buildForm(),
      ),
    );
  }

  Widget _buildLoadingState() {
    return Center(
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: const [
          CircularProgressIndicator(color: Colors.deepOrange),
          SizedBox(height: 16),
          Text('Analyzing your photo and preparing listing details...'),
        ],
      ),
    );
  }

  Widget _buildErrorState() {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(24.0),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const Icon(Icons.error_outline, size: 48, color: Colors.red),
            const SizedBox(height: 12),
            Text(
              _errorMessage!,
              textAlign: TextAlign.center,
              style: const TextStyle(color: Colors.red),
            ),
            const SizedBox(height: 20),
            ElevatedButton(
              onPressed: _runPipeline,
              style: ElevatedButton.styleFrom(
                backgroundColor: Colors.deepOrange,
                foregroundColor: Colors.white,
              ),
              child: const Text('Retry'),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildForm() {
    return SingleChildScrollView(
      padding: const EdgeInsets.all(24.0),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          ClipRRect(
            borderRadius: BorderRadius.circular(16),
            child: Image.file(
              widget.imageFile,
              height: 200,
              width: double.infinity,
              fit: BoxFit.cover,
            ),
          ),
          const SizedBox(height: 20),

          _buildField(label: 'Category', controller: _categoryController),
          _buildField(label: 'Material', controller: _materialController),
          _buildField(label: 'Title', controller: _titleController),

          // Description + mic button side by side
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Expanded(
                child: TextField(
                  controller: _descriptionController,
                  maxLines: 3,
                  decoration: const InputDecoration(
                    labelText: 'Description',
                    border: OutlineInputBorder(),
                  ),
                ),
              ),
              const SizedBox(width: 8),
              Container(
                decoration: BoxDecoration(
                  color: _isListening
                      ? Colors.deepOrange
                      : Colors.deepOrange.withOpacity(0.1),
                  shape: BoxShape.circle,
                ),
                child: IconButton(
                  icon: Icon(
                    Icons.mic,
                    color: _isListening ? Colors.white : Colors.deepOrange,
                  ),
                  tooltip: 'Speak instead of typing',
                  onPressed: _onMicPressed,
                ),
              ),
            ],
          ),
          const SizedBox(height: 16),

          _buildField(
            label: 'Price (₹)',
            controller: _priceController,
            keyboardType: TextInputType.number,
          ),

          const SizedBox(height: 12),

          SizedBox(
            height: 52,
            child: ElevatedButton(
              onPressed: _isPublishing ? null : _onPublish,
              style: ElevatedButton.styleFrom(
                backgroundColor: Colors.deepOrange,
                foregroundColor: Colors.white,
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(12),
                ),
              ),
              child: _isPublishing
                  ? const SizedBox(
                      height: 22,
                      width: 22,
                      child: CircularProgressIndicator(
                        color: Colors.white,
                        strokeWidth: 2,
                      ),
                    )
                  : const Text(
                      'Publish',
                      style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600),
                    ),
            ),
          ),
        ],
      ),
    );
  }
}