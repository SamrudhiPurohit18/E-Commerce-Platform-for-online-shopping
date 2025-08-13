import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { FaShoppingCart, FaArrowLeft, FaCreditCard, FaMapMarkerAlt, FaUser, FaPhone, FaEnvelope } from 'react-icons/fa';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'react-hot-toast';
import axios from 'axios';

// List of Indian states and union territories
const indianStates = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
  'Andaman and Nicobar Islands',
  'Chandigarh',
  'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi',
  'Jammu and Kashmir',
  'Ladakh',
  'Lakshadweep',
  'Puducherry'
];

// Map of states to major cities
const citiesByState = {
  'Andhra Pradesh': ['Visakhapatnam', 'Vijayawada', 'Guntur', 'Nellore', 'Kurnool', 'Rajahmundry', 'Kakinada', 'Tirupati', 'Eluru', 'Kadapa', 'Anantapur', 'Vizianagaram', 'Proddatur', 'Chittoor', 'Machilipatnam', 'Adoni', 'Ongole', 'Nandyal', 'Madanapalle'],
  'Arunachal Pradesh': ['Itanagar', 'Naharlagun', 'Pasighat', 'Tawang', 'Ziro', 'Bomdila', 'Aalo', 'Tezu', 'Namsai', 'Roing'],
  'Assam': ['Guwahati', 'Silchar', 'Dibrugarh', 'Jorhat', 'Nagaon', 'Tinsukia', 'Tezpur', 'Karimganj', 'Hailakandi', 'Sivasagar', 'Diphu', 'North Lakhimpur', 'Dhubri', 'Goalpara', 'Bongaigaon'],
  'Bihar': ['Patna', 'Gaya', 'Bhagalpur', 'Muzaffarpur', 'Darbhanga', 'Arrah', 'Begusarai', 'Chhapra', 'Katihar', 'Munger', 'Purnia', 'Saharsa', 'Sasaram', 'Hajipur', 'Dehri', 'Siwan', 'Motihari', 'Nawada', 'Bagaha', 'Buxar', 'Kishanganj', 'Sitamarhi', 'Jamalpur', 'Jehanabad', 'Aurangabad'],
  'Chhattisgarh': ['Raipur', 'Bhilai', 'Bilaspur', 'Korba', 'Durg', 'Rajnandgaon', 'Jagdalpur', 'Raigarh', 'Ambikapur', 'Mahasamund', 'Dhamtari', 'Chirmiri', 'Bhatapara', 'Dalli-Rajhara', 'Naila Janjgir', 'Tilda Newra', 'Mungeli', 'Manendragarh', 'Sakti'],
  'Goa': ['Panaji', 'Margao', 'Vasco da Gama', 'Mapusa', 'Ponda', 'Bicholim', 'Curchorem', 'Sanquelim', 'Canacona', 'Valpoi'],
  'Gujarat': ['Ahmedabad', 'Surat', 'Vadodara', 'Rajkot', 'Bhavnagar', 'Jamnagar', 'Junagadh', 'Gandhinagar', 'Anand', 'Nadiad', 'Morbi', 'Surendranagar', 'Gandhidham', 'Patan', 'Navsari', 'Mehsana', 'Bharuch', 'Porbandar', 'Palanpur', 'Valsad', 'Veraval', 'Godhra', 'Bhuj', 'Amreli', 'Dahod'],
  'Haryana': ['Faridabad', 'Gurugram', 'Panipat', 'Ambala', 'Yamunanagar', 'Rohtak', 'Hisar', 'Karnal', 'Sonipat', 'Panchkula', 'Kurukshetra', 'Sirsa', 'Bhiwani', 'Bahadurgarh', 'Jind', 'Kaithal', 'Rewari', 'Palwal', 'Hansi', 'Fatehabad'],
  'Himachal Pradesh': ['Shimla', 'Dharamshala', 'Solan', 'Mandi', 'Baddi', 'Nahan', 'Paonta Sahib', 'Sundarnagar', 'Chamba', 'Kullu', 'Hamirpur', 'Una', 'Bilaspur', 'Nurpur', 'Kangra'],
  'Jharkhand': ['Ranchi', 'Jamshedpur', 'Dhanbad', 'Bokaro Steel City', 'Deoghar', 'Phusro', 'Hazaribagh', 'Giridih', 'Ramgarh', 'Medininagar', 'Chirkunda', 'Gumla', 'Dumka', 'Chatra', 'Godda', 'Sahibganj', 'Lohardaga'],
  'Karnataka': ['Bengaluru', 'Mysuru', 'Hubballi-Dharwad', 'Mangaluru', 'Belagavi', 'Ballari', 'Vijayapura', 'Shivamogga', 'Tumakuru', 'Davanagere', 'Kalaburagi', 'Raichur', 'Bidar', 'Hassan', 'Gadag-Betageri', 'Udupi', 'Chitradurga', 'Bagalkote', 'Kolar', 'Mandya'],
  'Kerala': ['Thiruvananthapuram', 'Kochi', 'Kozhikode', 'Thrissur', 'Kollam', 'Palakkad', 'Alappuzha', 'Kannur', 'Kottayam', 'Kasaragod', 'Malappuram', 'Ponnani', 'Thalassery', 'Kayamkulam', 'Kanhangad', 'Cherthala', 'Chalakkudy', 'Changanassery', 'Pathanamthitta'],
  'Madhya Pradesh': ['Indore', 'Bhopal', 'Jabalpur', 'Gwalior', 'Ujjain', 'Sagar', 'Dewas', 'Satna', 'Ratlam', 'Rewa', 'Katni', 'Singrauli', 'Burhanpur', 'Khandwa', 'Morena', 'Bhind', 'Guna', 'Shivpuri', 'Vidisha', 'Chhindwara', 'Damoh', 'Mandsaur', 'Khargone', 'Neemuch', 'Pithampur'],
  'Maharashtra': ['Mumbai', 'Pune', 'Nagpur', 'Thane', 'Nashik', 'Aurangabad', 'Solapur', 'Kalyan-Dombivli', 'Vasai-Virar', 'Navi Mumbai', 'Kolhapur', 'Sangli-Miraj & Kupwad', 'Amravati', 'Nanded', 'Akola', 'Jalgaon', 'Latur', 'Ahmednagar', 'Dhule', 'Ichalkaranji', 'Chandrapur', 'Parbhani', 'Jalna', 'Bhusawal', 'Panvel', 'Satara', 'Beed', 'Yavatmal', 'Osmanabad', 'Nandurbar', 'Wardha'],
  'Manipur': ['Imphal', 'Bishnupur', 'Thoubal', 'Churachandpur', 'Kakching', 'Ukhrul', 'Senapati', 'Chandel', 'Tamenglong', 'Jiribam'],
  'Meghalaya': ['Shillong', 'Tura', 'Jowai', 'Nongstoin', 'Baghmara', 'Resubelpara', 'Williamnagar', 'Khliehriat', 'Mawkyrwat', 'Nongpoh'],
  'Mizoram': ['Aizawl', 'Lunglei', 'Champhai', 'Serchhip', 'Kolasib', 'Saitual', 'Khawzawl', 'Hnahthial', 'Lawngtlai', 'Mamit'],
  'Nagaland': ['Kohima', 'Dimapur', 'Mokokchung', 'Tuensang', 'Wokha', 'Zunheboto', 'Mon', 'Phek', 'Longleng', 'Kiphire', 'Peren'],
  'Odisha': ['Bhubaneswar', 'Cuttack', 'Rourkela', 'Berhampur', 'Sambalpur', 'Puri', 'Balasore', 'Bhadrak', 'Baripada', 'Jharsuguda', 'Jeypore', 'Bargarh', 'Balangir', 'Angul', 'Dhenkanal', 'Kendujhar', 'Rayagada', 'Sundargarh', 'Jajpur', 'Bhawanipatna'],
  'Punjab': ['Ludhiana', 'Amritsar', 'Jalandhar', 'Patiala', 'Bathinda', 'Mohali', 'Hoshiarpur', 'Batala', 'Pathankot', 'Moga', 'Abohar', 'Khanna', 'Malerkotla', 'Firozpur', 'Phagwara', 'Kapurthala', 'Zirakpur', 'Muktsar', 'Barnala', 'Rajpura', 'Sangrur', 'Faridkot'],
  'Rajasthan': ['Jaipur', 'Jodhpur', 'Kota', 'Bikaner', 'Ajmer', 'Udaipur', 'Bhilwara', 'Alwar', 'Bharatpur', 'Sri Ganganagar', 'Sikar', 'Pali', 'Barmer', 'Tonk', 'Kishangarh', 'Beawar', 'Hanumangarh', 'Dhaulpur', 'Gangapur City', 'Sawai Madhopur', 'Churu', 'Jhunjhunu', 'Baran', 'Chittorgarh', 'Makrana', 'Hindaun', 'Nagaur', 'Banswara', 'Bundi', 'Sujangarh'],
  'Sikkim': ['Gangtok', 'Namchi', 'Mangan', 'Gyalshing', 'Singtam', 'Jorethang', 'Ravongla', 'Chungthang', 'Rangpo', 'Soreng'],
  'Tamil Nadu': ['Chennai', 'Coimbatore', 'Madurai', 'Tiruchirappalli', 'Salem', 'Tirunelveli', 'Tiruppur', 'Ranipet', 'Vellore', 'Thanjavur', 'Erode', 'Dindigul', 'Karur', 'Udhagamandalam', 'Pollachi', 'Vaniyambadi', 'Ambur', 'Valparai', 'Gobichettipalayam', 'Tiruvannamalai', 'Cuddalore', 'Kumbakonam', 'Hosur', 'Nagercoil', 'Kancheepuram', 'Karaikkudi', 'Neyveli', 'Nagapattinam', 'Chidambaram', 'Thoothukudi'],
  'Telangana': ['Hyderabad', 'Warangal', 'Nizamabad', 'Karimnagar', 'Ramagundam', 'Khammam', 'Mahbubnagar', 'Nalgonda', 'Adilabad', 'Suryapet', 'Siddipet', 'Miryalaguda', 'Jagtial', 'Nirmal', 'Kamareddy', 'Kothagudem', 'Mancherial', 'Wanaparthy', 'Koratla', 'Sircilla'],
  'Tripura': ['Agartala', 'Udaipur', 'Dharmanagar', 'Kailashahar', 'Belonia', 'Khowai', 'Ambassa', 'Kumarghat', 'Teliamura', 'Bishalgarh'],
  'Uttar Pradesh': ['Lucknow', 'Kanpur', 'Ghaziabad', 'Agra', 'Meerut', 'Varanasi', 'Prayagraj', 'Bareilly', 'Aligarh', 'Moradabad', 'Saharanpur', 'Gorakhpur', 'Noida', 'Firozabad', 'Jhansi', 'Muzaffarnagar', 'Mathura', 'Shahjahanpur', 'Ayodhya', 'Rampur', 'Modinagar', 'Hapur', 'Etawah', 'Mirzapur', 'Bulandshahr', 'Amroha', 'Unnao', 'Sitapur', 'Raebareli', 'Orai', 'Bahraich', 'Jaunpur', 'Lakhimpur', 'Hathras', 'Banda', 'Pilibhit', 'Barabanki', 'Khurja', 'Gonda', 'Mainpuri', 'Lalitpur', 'Etah', 'Deoria', 'Badaun', 'Ghazipur', 'Sultanpur', 'Azamgarh', 'Basti', 'Chandausi'],
  'Uttarakhand': ['Dehradun', 'Haridwar', 'Roorkee', 'Haldwani', 'Rudrapur', 'Kashipur', 'Rishikesh', 'Kathgodam', 'Srinagar', 'Pithoragarh', 'Ramnagar', 'Kichha', 'Jaspur', 'Manglaur', 'Nainital', 'Mussoorie', 'Almora', 'Tehri', 'Pauri', 'Kotdwar'],
  'West Bengal': ['Kolkata', 'Asansol', 'Siliguri', 'Durgapur', 'Bardhaman', 'Malda', 'Baharampur', 'Habra', 'Jalpaiguri', 'Kharagpur', 'Shantipur', 'Dankuni', 'Dhulian', 'Ranaghat', 'Haldia', 'Raiganj', 'Krishnanagar', 'Nabadwip', 'Midnapore', 'Cooch Behar', 'Darjeeling', 'Alipurduar', 'Purulia', 'Bankura', 'Barrackpore', 'Contai', 'Balurghat'],
  'Andaman and Nicobar Islands': ['Port Blair', 'Havelock Island', 'Car Nicobar', 'Mayabunder', 'Diglipur', 'Little Andaman', 'Kamorta', 'Campbell Bay', 'Rangat', 'Long Island'],
  'Chandigarh': ['Chandigarh'],
  'Dadra and Nagar Haveli and Daman and Diu': ['Silvassa', 'Daman', 'Diu', 'Dadra', 'Naroli', 'Kachigam', 'Vapi', 'Dunetha', 'Dabhel', 'Bhimpore'],
  'Delhi': ['New Delhi', 'Delhi', 'Narela', 'Najafgarh', 'Nangloi Jat', 'Mundka', 'Bawana', 'Karawal Nagar', 'Seelampur', 'Sultanpur Majra'],
  'Jammu and Kashmir': ['Srinagar', 'Jammu', 'Anantnag', 'Baramulla', 'Kathua', 'Udhampur', 'Sopore', 'Poonch', 'Pulwama', 'Kulgam', 'Kupwara', 'Rajouri', 'Bandipore', 'Doda', 'Ganderbal', 'Handwara', 'Kishtwar', 'Ramban', 'Reasi', 'Samba'],
  'Ladakh': ['Leh', 'Kargil', 'Nubra', 'Zanskar', 'Drass', 'Khaltse', 'Sankoo', 'Padum', 'Diskit', 'Shyok'],
  'Lakshadweep': ['Kavaratti', 'Agatti', 'Minicoy', 'Andrott', 'Amini', 'Kiltan', 'Kalpeni', 'Kadmat', 'Chetlat', 'Bitra'],
  'Puducherry': ['Puducherry', 'Karaikal', 'Yanam', 'Mahe', 'Oupalam', 'Villianur', 'Thirubhuvanai', 'Ariyankuppam', 'Nedungadu', 'Thirunallar']
};

export default function Checkout() {
  const { isAuthenticated, user, loading } = useAuth();
  const [cart, setCart] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [buttonLoading, setButtonLoading] = useState(false);
  const [availableCities, setAvailableCities] = useState([]);
  const router = useRouter();
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
  });

  // Update available cities when state changes
  useEffect(() => {
    if (formData.state) {
      setAvailableCities(citiesByState[formData.state] || []);
      
      // Clear city selection if current city is not in the new state's city list
      if (formData.city && !citiesByState[formData.state]?.includes(formData.city)) {
        setFormData(prev => ({ ...prev, city: '' }));
      }
    } else {
      setAvailableCities([]);
    }
  }, [formData.state]);

  // Redirect distributors away from checkout page
  useEffect(() => {
    if (!loading && user && (user.role === 'distributor' || user.isDistributor)) {
      toast.error('Distributors cannot access the checkout page. Please use a customer account to make purchases.');
      router.push('/dashboard/distributor');
    }
  }, [user, loading, router]);

  // Fetch cart data
  useEffect(() => {
    const fetchCart = async () => {
      try {
        setIsLoading(true);
        
        // Fetch from local storage
        const storedCart = localStorage.getItem('swapcart_cart');
        if (storedCart) {
          setCart(JSON.parse(storedCart));
        }

        // Pre-fill user data if authenticated
        if (isAuthenticated && user) {
          setFormData(prevData => ({
            ...prevData,
            name: user.name || '',
            email: user.email || '',
            phone: user.phone || '',
            address: user.address?.street || '',
            city: user.address?.city || '',
            state: user.address?.state || '',
            pincode: user.address?.pincode || '',
          }));
        }
      } catch (error) {
        console.error('Error fetching cart:', error);
        toast.error('Failed to load your cart');
      } finally {
        setIsLoading(false);
      }
    };

    if (!loading) {
      fetchCart();
    }
  }, [loading, isAuthenticated, user]);

  // Redirect if not authenticated
  useEffect(() => {
    if (!loading && !isAuthenticated) {
      toast.error('Please log in to proceed with checkout');
      router.push('/login?redirect=checkout');
    }
  }, [loading, isAuthenticated, router]);

  // Redirect if cart is empty
  useEffect(() => {
    if (!isLoading && cart.length === 0) {
      toast.error('Your cart is empty');
      router.push('/cart');
    }
  }, [isLoading, cart, router]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prevData => ({
      ...prevData,
      [name]: value
    }));
  };

  const calculateSubtotal = () => {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  // Handle Razorpay payment
  const initializeRazorpay = () => {
    return new Promise(resolve => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handlePayment = async () => {
    // Form validation
    for (const field in formData) {
      if (!formData[field]) {
        toast.error(`Please fill in your ${field}`);
        return;
      }
    }

    try {
      setButtonLoading(true);

      // Check if Razorpay SDK is loaded
      const isRazorpayLoaded = await initializeRazorpay();
      if (!isRazorpayLoaded) {
        toast.error('Razorpay SDK failed to load');
        setButtonLoading(false);
        return;
      }

      // Create an order on your server
      const { data } = await axios.post('/api/payments/razorpay-create-order', {
        amount: calculateSubtotal() * 100, // amount in paise
        currency: 'INR',
        receipt: `receipt_${Date.now()}`,
        items: cart,
        shippingAddress: formData
      });

      if (!data.success) {
        toast.error(data.message || 'Failed to create order');
        setButtonLoading(false);
        return;
      }

      // Configure Razorpay options
      const options = {
        // Use a hardcoded test key temporarily
        key: "rzp_test_xhhHfrdPz8kElq", // Replace with your actual test key
        amount: data.order.amount,
        currency: data.order.currency,
        name: 'SwapCart',
        description: 'Purchase from SwapCart',
        order_id: data.order.id,
        handler: async (response) => {
          try {
            // Verify payment on server
            const { data: verifyData } = await axios.post('/api/payments/razorpay-verify', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature
            });
            
            if (verifyData.success) {
              // Clear cart and redirect to success page
              localStorage.setItem('swapcart_cart', JSON.stringify([]));
              router.push(`/order-confirmation?orderId=${verifyData.orderId}`);
            } else {
              toast.error('Payment verification failed');
            }
          } catch (error) {
            console.error('Error verifying payment:', error);
            toast.error('Payment verification failed');
          }
        },
        prefill: {
          name: formData.name,
          email: formData.email,
          contact: formData.phone
        },
        theme: {
          color: '#3399cc'
        }
      };

      // Create Razorpay instance and open payment widget
      const razorpay = new window.Razorpay(options);
      razorpay.open();
      
    } catch (error) {
      console.error('Error processing payment:', error);
      toast.error(error.response?.data?.message || 'Failed to process payment');
    } finally {
      setButtonLoading(false);
    }
  };

  if (loading || isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[80vh]">
        <div className="spinner"></div>
      </div>
    );
  }

  if (!isAuthenticated || cart.length === 0) {
    return null; // Will be redirected by useEffect
  }

  return (
    <>
      <Head>
        <title>Checkout | SwapCart</title>
        <meta name="description" content="Complete your purchase" />
      </Head>

      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8 flex items-center text-white">
          <FaCreditCard className="mr-2" /> Checkout
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Shipping Information */}
          <div className="lg:col-span-2">
            <div className="bg-slate-800/60 border border-slate-700/50 shadow-md rounded-lg p-6 mb-6">
              <h2 className="text-xl font-semibold mb-4 flex items-center text-white">
                <FaMapMarkerAlt className="mr-2 text-cyan-400" /> Shipping Information
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-gray-300 mb-1">
                    Full Name*
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <FaUser className="text-gray-400" />
                    </div>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      className="pl-10 w-full rounded-md bg-slate-900 border border-slate-700 text-white shadow-sm focus:border-cyan-500 focus:ring focus:ring-cyan-500 focus:ring-opacity-50"
                      required
                    />
                  </div>
                </div>
                
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-1">
                    Email*
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <FaEnvelope className="text-gray-400" />
                    </div>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      className="pl-10 w-full rounded-md bg-slate-900 border border-slate-700 text-white shadow-sm focus:border-cyan-500 focus:ring focus:ring-cyan-500 focus:ring-opacity-50"
                      required
                    />
                  </div>
                </div>
                
                <div>
                  <label htmlFor="phone" className="block text-sm font-medium text-gray-300 mb-1">
                    Phone Number*
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <FaPhone className="text-gray-400" />
                    </div>
                    <input
                      type="tel"
                      id="phone"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      className="pl-10 w-full rounded-md bg-slate-900 border border-slate-700 text-white shadow-sm focus:border-cyan-500 focus:ring focus:ring-cyan-500 focus:ring-opacity-50"
                      required
                    />
                  </div>
                </div>
                
                <div className="md:col-span-2">
                  <label htmlFor="address" className="block text-sm font-medium text-gray-300 mb-1">
                    Address*
                  </label>
                  <textarea
                    id="address"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    rows="3"
                    className="w-full rounded-md bg-slate-900 border border-slate-700 text-white shadow-sm focus:border-cyan-500 focus:ring focus:ring-cyan-500 focus:ring-opacity-50"
                    required
                  ></textarea>
                </div>
                
                <div>
                  <label htmlFor="city" className="block text-sm font-medium text-gray-300 mb-1">
                    City*
                  </label>
                  <select
                    id="city"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    className="w-full rounded-md bg-slate-900 border border-slate-700 text-white shadow-sm focus:border-cyan-500 focus:ring focus:ring-cyan-500 focus:ring-opacity-50"
                    required
                    disabled={!formData.state} // Disable if no state is selected
                  >
                    <option value="">Select City</option>
                    {availableCities.map((city) => (
                      <option key={city} value={city}>
                        {city}
                      </option>
                    ))}
                  </select>
                  {!formData.state && (
                    <p className="mt-1 text-xs text-yellow-400">Please select a state first</p>
                  )}
                </div>
                
                <div>
                  <label htmlFor="state" className="block text-sm font-medium text-gray-300 mb-1">
                    State*
                  </label>
                  <select
                    id="state"
                    name="state"
                    value={formData.state}
                    onChange={handleChange}
                    className="w-full rounded-md bg-slate-900 border border-slate-700 text-white shadow-sm focus:border-cyan-500 focus:ring focus:ring-cyan-500 focus:ring-opacity-50"
                    required
                  >
                    <option value="">Select State</option>
                    {indianStates.map((state) => (
                      <option key={state} value={state}>
                        {state}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label htmlFor="pincode" className="block text-sm font-medium text-gray-300 mb-1">
                    Pincode*
                  </label>
                  <input
                    type="text"
                    id="pincode"
                    name="pincode"
                    value={formData.pincode}
                    onChange={handleChange}
                    className="w-full rounded-md bg-slate-900 border border-slate-700 text-white shadow-sm focus:border-cyan-500 focus:ring focus:ring-cyan-500 focus:ring-opacity-50"
                    required
                  />
                </div>
              </div>
            </div>
            
            {/* Order Items */}
            <div className="bg-slate-800/60 border border-slate-700/50 shadow-md rounded-lg p-6">
              <h2 className="text-xl font-semibold mb-4 flex items-center text-white">
                <FaShoppingCart className="mr-2 text-cyan-400" /> Order Items
              </h2>
              
              <div className="divide-y divide-slate-700">
                {cart.map((item) => (
                  <div key={item.id} className="py-3 flex justify-between items-center">
                    <div className="flex items-center">
                      <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-md bg-slate-700">
                        {item.image ? (
                          <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                        ) : (
                          <div className="h-full w-full bg-slate-700 flex items-center justify-center">
                            <span className="text-gray-400 text-xs">No image</span>
                          </div>
                        )}
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-white">{item.name}</div>
                        <div className="text-sm text-gray-400">Qty: {item.quantity}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium text-gray-300">₹{item.price.toFixed(2)}</div>
                      <div className="text-sm font-bold text-cyan-400">₹{(item.price * item.quantity).toFixed(2)}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-slate-800/60 border border-slate-700/50 shadow-md rounded-lg p-6 sticky top-4">
              <h2 className="text-xl font-semibold mb-4 text-white">Order Summary</h2>
              <div className="space-y-3 mb-6">
                <div className="flex justify-between py-2 border-t border-slate-700">
                  <span className="font-medium text-gray-300">Subtotal:</span>
                  <span className="font-medium text-white">₹{calculateSubtotal().toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Shipping:</span>
                  <span className="font-medium text-green-400">Free</span>
                </div>
                <div className="border-t border-slate-700 pt-3 mt-3">
                  <div className="flex justify-between py-2 font-bold text-lg border-t border-slate-600">
                    <span className="text-white">Total:</span>
                    <span className="text-gradient-primary">₹{calculateSubtotal().toFixed(2)}</span>
                  </div>
                </div>
              </div>
              
              <button 
                onClick={handlePayment}
                disabled={buttonLoading}
                className="btn btn-primary w-full flex items-center justify-center bg-gradient-to-r from-purple-600 to-blue-600 text-white btn-shine"
              >
                {buttonLoading ? (
                  <>
                    <div className="spinner-sm mr-2"></div> Processing...
                  </>
                ) : (
                  <>
                    <FaCreditCard className="mr-2" /> Pay with Razorpay
                  </>
                )}
              </button>
              
              <Link href="/cart" className="text-blue-400 hover:text-cyan-400 flex items-center justify-center mt-4">
                <FaArrowLeft className="mr-2" /> Back to Cart
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
} 