/// Marketplace module - Integration with Kiosk protocol for trading items
module suikart::marketplace {
    use sui::object::{Self, UID};
    use sui::transfer;
    use sui::tx_context::{Self, TxContext};
    use sui::coin::{Self, Coin};
    use sui::sui::SUI;
    use sui::event;
    use std::string::String;

    /// Marketplace listing (simplified - in production use Kiosk protocol)
    struct Listing has key, store {
        id: UID,
        item_id: address,
        item_type: String,
        seller: address,
        price: u64,
        is_active: bool,
    }

    /// Listing created event
    struct ListingCreated has copy, drop {
        listing_id: address,
        item_id: address,
        seller: address,
        price: u64,
    }

    /// Sale completed event
    struct SaleCompleted has copy, drop {
        listing_id: address,
        item_id: address,
        seller: address,
        buyer: address,
        price: u64,
    }

    /// Create a new listing
    public entry fun create_listing(
        item_id: address,
        item_type: String,
        price: u64,
        ctx: &mut TxContext
    ) {
        let listing = Listing {
            id: object::new(ctx),
            item_id,
            item_type,
            seller: tx_context::sender(ctx),
            price,
            is_active: true,
        };

        event::emit(ListingCreated {
            listing_id: object::uid_to_address(&listing.id),
            item_id,
            seller: tx_context::sender(ctx),
            price,
        });

        transfer::share_object(listing);
    }

    /// Purchase an item (simplified - real implementation integrates with Kiosk)
    public entry fun purchase_listing(
        listing: &mut Listing,
        payment: Coin<SUI>,
        ctx: &mut TxContext
    ) {
        assert!(listing.is_active, 0);
        assert!(coin::value(&payment) >= listing.price, 1);

        let buyer = tx_context::sender(ctx);
        
        // Transfer payment to seller
        transfer::public_transfer(payment, listing.seller);

        // Mark listing as inactive
        listing.is_active = false;

        event::emit(SaleCompleted {
            listing_id: object::uid_to_address(&listing.id),
            item_id: listing.item_id,
            seller: listing.seller,
            buyer,
            price: listing.price,
        });

        // Note: Actual item transfer would be handled by Kiosk protocol
    }

    /// Cancel a listing
    public entry fun cancel_listing(
        listing: &mut Listing,
        ctx: &mut TxContext
    ) {
        assert!(listing.seller == tx_context::sender(ctx), 2);
        assert!(listing.is_active, 0);
        
        listing.is_active = false;
    }

    /// Getters
    public fun get_price(listing: &Listing): u64 { listing.price }
    public fun get_seller(listing: &Listing): address { listing.seller }
    public fun is_active(listing: &Listing): bool { listing.is_active }
}
