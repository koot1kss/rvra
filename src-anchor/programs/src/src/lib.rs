use anchor_lang::prelude::*;

declare_id!("4qEovHqxid2z4YWKuUCywQH5ppMPVZhuzLdX2yH6KML1");

#[program]
pub mod src {
    use super::*;

    pub fn create_event(
        ctx: Context<CreateEvent>,
        title: String,
        description: String,
        date: String,
        location: String,
        tickets_total: u32,
        price: u64,
        image_url: String,
        free_tickets: u32,
    ) -> Result<()> {
        require!(
            free_tickets <= tickets_total,
            ErrorCode::InvalidFreeTickets
        );

        let event = &mut ctx.accounts.event;
        event.organizer = ctx.accounts.organizer.key();
        event.title = title;
        event.description = description;
        event.date = date;
        event.location = location;
        event.tickets_total = tickets_total;
        event.tickets_sold = 0;
        event.price = price;
        event.image_url = image_url;
        event.free_tickets_remaining = free_tickets;
        event.bump = ctx.bumps.event;
        Ok(())
    }

    pub fn create_promo_code(
        ctx: Context<CreatePromoCode>,
        code: String,
        discount_percent: u8,
        is_free: bool,
        max_uses: u32,
    ) -> Result<()> {
        require!(
            discount_percent <= 100,
            ErrorCode::InvalidDiscount
        );

        let promo = &mut ctx.accounts.promo_code;
        promo.event = ctx.accounts.event.key();
        promo.code = code;
        promo.discount_percent = discount_percent;
        promo.is_free = is_free;
        promo.max_uses = max_uses;
        promo.current_uses = 0;
        promo.bump = ctx.bumps.promo_code;
        Ok(())
    }

    pub fn update_event(
        ctx: Context<UpdateEvent>,
        description: String,
        date: String,
        location: String,
        image_url: String,
    ) -> Result<()> {
        let event = &mut ctx.accounts.event;
        
        require!(
            event.organizer == ctx.accounts.organizer.key(),
            ErrorCode::Unauthorized
        );

        event.description = description;
        event.date = date;
        event.location = location;
        event.image_url = image_url;
        
        Ok(())
    }

    pub fn delete_event(ctx: Context<DeleteEvent>) -> Result<()> {
        let event = &ctx.accounts.event;
        
        require!(
            event.organizer == ctx.accounts.organizer.key(),
            ErrorCode::Unauthorized
        );

        require!(
            event.tickets_sold == 0,
            ErrorCode::CannotDeleteWithSoldTickets
        );

        Ok(())
    }

    pub fn buy_ticket(ctx: Context<BuyTicket>, _event_id: u64) -> Result<()> {
        let event = &mut ctx.accounts.event;
        
        require!(event.tickets_sold < event.tickets_total, ErrorCode::SoldOut);

        let ticket = &mut ctx.accounts.ticket;
        ticket.event = event.key();
        ticket.owner = ctx.accounts.buyer.key();
        ticket.ticket_number = event.tickets_sold + 1;
        ticket.is_free = false;
        ticket.bump = ctx.bumps.ticket;

        event.tickets_sold += 1;

        let transfer_instruction = anchor_lang::solana_program::system_instruction::transfer(
            &ctx.accounts.buyer.key(),
            &event.organizer,
            event.price,
        );

        anchor_lang::solana_program::program::invoke(
            &transfer_instruction,
            &[
                ctx.accounts.buyer.to_account_info(),
                ctx.accounts.organizer_account.to_account_info(),
            ],
        )?;

        Ok(())
    }

    pub fn buy_ticket_with_promo(
        ctx: Context<BuyTicketWithPromo>,
        _event_id: u64,
    ) -> Result<()> {
        let event = &mut ctx.accounts.event;
        let promo = &mut ctx.accounts.promo_code;
        
        require!(event.tickets_sold < event.tickets_total, ErrorCode::SoldOut);
        require!(promo.current_uses < promo.max_uses, ErrorCode::PromoCodeExpired);

        let ticket = &mut ctx.accounts.ticket;
        ticket.event = event.key();
        ticket.owner = ctx.accounts.buyer.key();
        ticket.ticket_number = event.tickets_sold + 1;
        ticket.is_free = promo.is_free;
        ticket.bump = ctx.bumps.ticket;

        event.tickets_sold += 1;
        promo.current_uses += 1;

        if !promo.is_free {
            let discounted_price = event.price
                .checked_mul(100 - promo.discount_percent as u64)
                .unwrap()
                .checked_div(100)
                .unwrap();

            if discounted_price > 0 {
                let transfer_instruction = anchor_lang::solana_program::system_instruction::transfer(
                    &ctx.accounts.buyer.key(),
                    &event.organizer,
                    discounted_price,
                );

                anchor_lang::solana_program::program::invoke(
                    &transfer_instruction,
                    &[
                        ctx.accounts.buyer.to_account_info(),
                        ctx.accounts.organizer_account.to_account_info(),
                    ],
                )?;
            }
        }

        Ok(())
    }

    pub fn claim_free_ticket(ctx: Context<ClaimFreeTicket>, _event_id: u64) -> Result<()> {
        let event = &mut ctx.accounts.event;
        
        require!(event.tickets_sold < event.tickets_total, ErrorCode::SoldOut);
        require!(event.free_tickets_remaining > 0, ErrorCode::NoFreeTicketsLeft);

        let ticket = &mut ctx.accounts.ticket;
        ticket.event = event.key();
        ticket.owner = ctx.accounts.claimer.key();
        ticket.ticket_number = event.tickets_sold + 1;
        ticket.is_free = true;
        ticket.bump = ctx.bumps.ticket;

        event.tickets_sold += 1;
        event.free_tickets_remaining -= 1;

        Ok(())
    }
}

#[derive(Accounts)]
#[instruction(title: String)]
pub struct CreateEvent<'info> {
    #[account(
        init,
        payer = organizer,
        space = 8 + Event::INIT_SPACE,
        seeds = [b"event", organizer.key().as_ref(), title.as_bytes()],
        bump
    )]
    pub event: Account<'info, Event>,
    #[account(mut)]
    pub organizer: Signer<'info>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
#[instruction(code: String)]
pub struct CreatePromoCode<'info> {
    pub event: Account<'info, Event>,
    #[account(
        init,
        payer = organizer,
        space = 8 + PromoCode::INIT_SPACE,
        seeds = [b"promo", event.key().as_ref(), code.as_bytes()],
        bump
    )]
    pub promo_code: Account<'info, PromoCode>,
    #[account(mut)]
    pub organizer: Signer<'info>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct UpdateEvent<'info> {
    #[account(mut)]
    pub event: Account<'info, Event>,
    pub organizer: Signer<'info>,
}

#[derive(Accounts)]
pub struct DeleteEvent<'info> {
    #[account(
        mut,
        close = organizer
    )]
    pub event: Account<'info, Event>,
    #[account(mut)]
    pub organizer: Signer<'info>,
}

#[derive(Accounts)]
#[instruction(event_id: u64)]
pub struct BuyTicket<'info> {
    #[account(mut)]
    pub event: Account<'info, Event>,
    #[account(
        init,
        payer = buyer,
        space = 8 + Ticket::INIT_SPACE,
        seeds = [b"ticket", event.key().as_ref(), &event.tickets_sold.to_le_bytes()],
        bump
    )]
    pub ticket: Account<'info, Ticket>,
    #[account(mut)]
    pub buyer: Signer<'info>,
    /// CHECK: This is the organizer account to receive payment
    #[account(mut)]
    pub organizer_account: AccountInfo<'info>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
#[instruction(event_id: u64)]
pub struct BuyTicketWithPromo<'info> {
    #[account(mut)]
    pub event: Account<'info, Event>,
    #[account(mut)]
    pub promo_code: Account<'info, PromoCode>,
    #[account(
        init,
        payer = buyer,
        space = 8 + Ticket::INIT_SPACE,
        seeds = [b"ticket", event.key().as_ref(), &event.tickets_sold.to_le_bytes()],
        bump
    )]
    pub ticket: Account<'info, Ticket>,
    #[account(mut)]
    pub buyer: Signer<'info>,
    /// CHECK: This is the organizer account to receive payment
    #[account(mut)]
    pub organizer_account: AccountInfo<'info>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
#[instruction(event_id: u64)]
pub struct ClaimFreeTicket<'info> {
    #[account(mut)]
    pub event: Account<'info, Event>,
    #[account(
        init,
        payer = claimer,
        space = 8 + Ticket::INIT_SPACE,
        seeds = [b"ticket", event.key().as_ref(), &event.tickets_sold.to_le_bytes()],
        bump
    )]
    pub ticket: Account<'info, Ticket>,
    #[account(mut)]
    pub claimer: Signer<'info>,
    pub system_program: Program<'info, System>,
}

#[account]
#[derive(InitSpace)]
pub struct Event {
    pub organizer: Pubkey,
    #[max_len(100)]
    pub title: String,
    #[max_len(500)]
    pub description: String,
    #[max_len(50)]
    pub date: String,
    #[max_len(100)]
    pub location: String,
    pub tickets_total: u32,
    pub tickets_sold: u32,
    pub price: u64,
    #[max_len(200)]
    pub image_url: String,
    pub free_tickets_remaining: u32,
    pub bump: u8,
}

#[account]
#[derive(InitSpace)]
pub struct Ticket {
    pub event: Pubkey,
    pub owner: Pubkey,
    pub ticket_number: u32,
    pub is_free: bool,
    pub bump: u8,
}

#[account]
#[derive(InitSpace)]
pub struct PromoCode {
    pub event: Pubkey,
    #[max_len(20)]
    pub code: String,
    pub discount_percent: u8,
    pub is_free: bool,
    pub max_uses: u32,
    pub current_uses: u32,
    pub bump: u8,
}

#[error_code]
pub enum ErrorCode {
    #[msg("All tickets are sold out")]
    SoldOut,
    #[msg("Only the organizer can perform this action")]
    Unauthorized,
    #[msg("Cannot delete event with sold tickets")]
    CannotDeleteWithSoldTickets,
    #[msg("Invalid number of free tickets")]
    InvalidFreeTickets,
    #[msg("Invalid discount percentage")]
    InvalidDiscount,
    #[msg("Promo code has reached maximum uses")]
    PromoCodeExpired,
    #[msg("No free tickets remaining")]
    NoFreeTicketsLeft,
}
